// Moderação do Marketplace (somente admin). As server functions client-callable
// ficam em marketplace.ts e chamam assertAdmin() antes de entrar aqui.
import { prisma } from "./prisma";

// ---- Resumo / KPIs ----
export async function statsMarketplace() {
  const [empresas, verificadas, ativas, porStatus, leads, seguidores] = await Promise.all([
    prisma.mkt_empresa.count(),
    prisma.mkt_empresa.count({ where: { verificada: true } }),
    prisma.mkt_empresa.count({ where: { ativa: true } }),
    prisma.mkt_anuncio.groupBy({ by: ["status"], _count: true }),
    prisma.mkt_lead.groupBy({ by: ["tipo"], _count: true }),
    prisma.mkt_seguidor.count(),
  ]);
  const status: Record<string, number> = {};
  for (const s of porStatus) status[s.status] = s._count;
  const leadsPorTipo: Record<string, number> = {};
  for (const l of leads) leadsPorTipo[l.tipo] = l._count;
  return {
    empresas,
    verificadas,
    ativas,
    suspensas: empresas - ativas,
    anuncios: Object.values(status).reduce((a, b) => a + b, 0),
    status,
    leads: leadsPorTipo,
    seguidores,
  };
}

// ---- Anúncios ----
export async function listarAnunciosAdmin(filtro: { status?: string | null; q?: string | null }) {
  const where: any = {};
  if (filtro.status) where.status = filtro.status;
  if (filtro.q) {
    where.OR = [
      { titulo: { contains: filtro.q } },
      { marca: { contains: filtro.q } },
      { empresa: { is: { nome: { contains: filtro.q } } } },
      { empresa: { is: { handle: { contains: filtro.q } } } },
    ];
  }
  const itens = await prisma.mkt_anuncio.findMany({
    where,
    include: {
      fotos: { orderBy: { ordem: "asc" }, take: 1 },
      empresa: { select: { handle: true, nome: true, verificada: true, ativa: true } },
    },
    orderBy: { created_at: "desc" },
    take: 300,
  });
  return itens.map((a) => ({
    id: a.id,
    titulo: a.titulo,
    tipo: a.tipo,
    marca: a.marca,
    preco: a.preco ? Number(a.preco) : null,
    moeda: a.moeda,
    precoConsultar: a.preco_consultar,
    status: a.status,
    motivoRechazo: a.motivo_rechazo,
    destaque: a.destaque_ate ? new Date(a.destaque_ate) > new Date() : false,
    views: a.views,
    creado: a.created_at,
    foto: a.fotos[0]?.image_path ?? null,
    empresa: a.empresa
      ? {
          handle: a.empresa.handle,
          nome: a.empresa.nome,
          verificada: a.empresa.verificada,
          ativa: a.empresa.ativa,
        }
      : null,
  }));
}

const DIAS_DESTAQUE = 30;

// acao: aprobar | rechazar | pausar | activar | destacar | quitar_destaque | borrar
export async function moderarAnuncio(id: number, acao: string, motivo?: string) {
  const a = await prisma.mkt_anuncio.findUnique({ where: { id }, select: { id: true } });
  if (!a) return { erro: "Anuncio no encontrado." };

  switch (acao) {
    case "aprobar":
    case "activar":
      await prisma.mkt_anuncio.update({
        where: { id },
        data: { status: "ACTIVO", motivo_rechazo: null },
      });
      return { ok: true };
    case "rechazar":
      await prisma.mkt_anuncio.update({
        where: { id },
        data: { status: "RECHAZADO", motivo_rechazo: (motivo || "").slice(0, 200) || null },
      });
      return { ok: true };
    case "pausar":
      await prisma.mkt_anuncio.update({ where: { id }, data: { status: "PAUSADO" } });
      return { ok: true };
    case "destacar":
      await prisma.mkt_anuncio.update({
        where: { id },
        data: { destaque_ate: new Date(Date.now() + DIAS_DESTAQUE * 86400_000) },
      });
      return { ok: true };
    case "quitar_destaque":
      await prisma.mkt_anuncio.update({ where: { id }, data: { destaque_ate: null } });
      return { ok: true };
    case "borrar":
      await prisma.mkt_anuncio.delete({ where: { id } });
      return { ok: true };
    default:
      return { erro: "Acción inválida." };
  }
}

// ---- Empresas (lojas) ----
export async function listarEmpresasAdmin(filtro: { q?: string | null; estado?: string | null }) {
  const where: any = {};
  if (filtro.estado === "verificadas") where.verificada = true;
  else if (filtro.estado === "suspensas") where.ativa = false;
  else if (filtro.estado === "activas") where.ativa = true;
  if (filtro.q) {
    where.OR = [
      { nome: { contains: filtro.q } },
      { handle: { contains: filtro.q } },
      { telefone_wa: { contains: filtro.q } },
    ];
  }
  const empresas = await prisma.mkt_empresa.findMany({
    where,
    include: {
      _count: {
        select: {
          seguidores: true,
          anuncios: { where: { status: "ACTIVO" } },
        },
      },
    },
    orderBy: { created_at: "desc" },
    take: 300,
  });
  const userIds = empresas.map((e) => e.user_id);
  const bloqueados = new Set(
    (
      await prisma.mkt_bloqueio.findMany({
        where: { user_id: { in: userIds } },
        select: { user_id: true },
      })
    ).map((b) => b.user_id),
  );
  return empresas.map((e) => ({
    id: e.id,
    userId: e.user_id,
    handle: e.handle,
    nome: e.nome,
    logoUrl: e.logo_url,
    telefoneWa: e.telefone_wa,
    ubicacion: e.ubicacion,
    departamento: e.departamento,
    verificada: e.verificada,
    ativa: e.ativa,
    plano: e.plano,
    limite: e.limite_anuncios,
    anunciosActivos: e._count.anuncios,
    seguidores: e._count.seguidores,
    bloqueado: bloqueados.has(e.user_id),
    creado: e.created_at,
  }));
}

// Bloquear/desbloquear um usuário do marketplace.
export async function bloquearUsuario(userId: number, motivo?: string) {
  await prisma.mkt_bloqueio.upsert({
    where: { user_id: userId },
    create: { user_id: userId, motivo: motivo?.slice(0, 200) || null },
    update: { motivo: motivo?.slice(0, 200) || null },
  });
  return { ok: true };
}
export async function desbloquearUsuario(userId: number) {
  await prisma.mkt_bloqueio.deleteMany({ where: { user_id: userId } });
  return { ok: true };
}

// ---- Verificações do selo ----
export async function listarVerificaciones(status?: string | null) {
  const vs = await prisma.mkt_verificacao.findMany({
    where: status ? { status } : {},
    include: { empresa: { select: { id: true, handle: true, nome: true, verificada: true } } },
    orderBy: { created_at: "desc" },
    take: 200,
  });
  return vs.map((v) => ({
    id: v.id,
    documento: v.documento,
    nombre: v.nombre,
    status: v.status,
    creado: v.created_at,
    empresa: v.empresa,
  }));
}

export async function resolverVerificacion(id: number, aprobar: boolean) {
  const v = await prisma.mkt_verificacao.findUnique({
    where: { id },
    select: { empresa_id: true },
  });
  if (!v) return { erro: "No encontrada." };
  await prisma.mkt_verificacao.update({
    where: { id },
    data: { status: aprobar ? "APROBADO" : "RECHAZADO" },
  });
  if (aprobar)
    await prisma.mkt_empresa.update({ where: { id: v.empresa_id }, data: { verificada: true } });
  return { ok: true };
}

export async function contarVerificacionesPendentes() {
  return prisma.mkt_verificacao.count({ where: { status: "PENDIENTE" } });
}

export async function moderarEmpresa(
  id: number,
  patch: Partial<{ verificada: boolean; ativa: boolean; plano: string; limite_anuncios: number }>,
) {
  const e = await prisma.mkt_empresa.findUnique({ where: { id }, select: { id: true } });
  if (!e) return { erro: "Tienda no encontrada." };
  const data: any = {};
  if (patch.verificada !== undefined) data.verificada = !!patch.verificada;
  if (patch.ativa !== undefined) data.ativa = !!patch.ativa;
  if (patch.plano !== undefined && ["GRATIS", "PRO", "VERIFICADO"].includes(patch.plano))
    data.plano = patch.plano;
  if (patch.limite_anuncios !== undefined)
    data.limite_anuncios = Math.max(0, Math.min(9999, Math.trunc(patch.limite_anuncios)));
  if (Object.keys(data).length === 0) return { erro: "Nada para cambiar." };
  await prisma.mkt_empresa.update({ where: { id }, data });
  return { ok: true };
}
