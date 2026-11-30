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

// ---- Crescimento (visitas, views, contatos, novos anúncios/lojas no tempo) ----
export type Gran = "dia" | "semana" | "mes";

// Visitas às páginas do marketplace: /marketplace, /maquinas(/...), /maquina/..., /m/... (es e pt)
const REGEX_MKT = "^(/pt)?/(marketplace|maquinas?|m/)";

function exprBucket(gran: Gran) {
  if (gran === "mes") return "DATE_FORMAT(created_at, '%Y-%m')";
  if (gran === "semana")
    return "DATE_FORMAT(DATE_SUB(created_at, INTERVAL WEEKDAY(created_at) DAY), '%Y-%m-%d')";
  return "DATE_FORMAT(created_at, '%Y-%m-%d')";
}

function bucketsEsperados(gran: Gran): string[] {
  const out: string[] = [];
  const hoje = new Date();
  if (gran === "mes") {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    }
  } else if (gran === "semana") {
    const monday = new Date(hoje);
    monday.setDate(hoje.getDate() - ((hoje.getDay() + 6) % 7)); // segunda desta semana
    for (let i = 11; i >= 0; i--) {
      const d = new Date(monday);
      d.setDate(monday.getDate() - i * 7);
      out.push(d.toISOString().slice(0, 10));
    }
  } else {
    for (let i = 29; i >= 0; i--) {
      const d = new Date(hoje);
      d.setDate(hoje.getDate() - i);
      out.push(d.toISOString().slice(0, 10));
    }
  }
  return out;
}

function inicioDe(gran: Gran): string {
  if (gran === "mes") return "DATE_SUB(DATE_FORMAT(CURDATE(),'%Y-%m-01'), INTERVAL 11 MONTH)";
  if (gran === "semana")
    return "DATE_SUB(DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY), INTERVAL 11 WEEK)";
  return "DATE_SUB(CURDATE(), INTERVAL 29 DAY)";
}

export async function crescimentoMarketplace(gran: Gran) {
  const b = exprBucket(gran);
  const desde = inicioDe(gran);
  const [visitas, leads, anuncios, lojas] = await Promise.all([
    prisma.$queryRawUnsafe<Array<{ b: string; n: bigint }>>(
      `SELECT ${b} AS b, COUNT(*) AS n FROM site_visits
       WHERE created_at >= ${desde} AND path REGEXP ? GROUP BY b`,
      REGEX_MKT,
    ),
    prisma.$queryRawUnsafe<Array<{ b: string; tipo: string; n: bigint }>>(
      `SELECT ${b} AS b, tipo, COUNT(*) AS n FROM mkt_lead
       WHERE created_at >= ${desde} GROUP BY b, tipo`,
    ),
    prisma.$queryRawUnsafe<Array<{ b: string; n: bigint }>>(
      `SELECT ${b} AS b, COUNT(*) AS n FROM mkt_anuncio WHERE created_at >= ${desde} GROUP BY b`,
    ),
    prisma.$queryRawUnsafe<Array<{ b: string; n: bigint }>>(
      `SELECT ${b} AS b, COUNT(*) AS n FROM mkt_empresa WHERE created_at >= ${desde} GROUP BY b`,
    ),
  ]);

  const base = new Map(
    bucketsEsperados(gran).map((r) => [
      r,
      { rotulo: r, visitas: 0, views: 0, contatos: 0, anuncios: 0, lojas: 0 },
    ]),
  );
  for (const v of visitas) {
    const row = base.get(v.b);
    if (row) row.visitas = Number(v.n);
  }
  for (const l of leads) {
    const row = base.get(l.b);
    if (row) {
      if (l.tipo === "whatsapp") row.contatos = Number(l.n);
      else row.views += Number(l.n);
    }
  }
  for (const a of anuncios) {
    const row = base.get(a.b);
    if (row) row.anuncios = Number(a.n);
  }
  for (const e of lojas) {
    const row = base.get(e.b);
    if (row) row.lojas = Number(e.n);
  }

  const serie = [...base.values()];
  const soma = (k: "visitas" | "views" | "contatos" | "anuncios" | "lojas") =>
    serie.reduce((s, r) => s + r[k], 0);
  return {
    gran,
    serie,
    totais: {
      visitas: soma("visitas"),
      views: soma("views"),
      contatos: soma("contatos"),
      anuncios: soma("anuncios"),
      lojas: soma("lojas"),
    },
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

// ---- Criação de anúncios em lote (admin) ----
export type FilaLote = {
  titulo: string;
  tipo: string;
  marca?: string | null;
  modelo?: string | null;
  ano?: number | null;
  horas_km?: number | null;
  unidade_uso?: string | null;
  preco?: number | null;
  moeda?: string | null;
  departamento?: string | null;
  cidade?: string | null;
  descricao?: string | null;
  video_url?: string | null;
  fotos?: string[];
};

const TIPOS_VALIDOS = [
  "tractor",
  "cosechadora",
  "pulverizadora",
  "implemento",
  "sembradora",
  "camion",
  "otro",
];

export async function criarAnunciosLote(empresaId: number, filas: FilaLote[], rascunho = false) {
  const e = await prisma.mkt_empresa.findUnique({
    where: { id: empresaId },
    select: { id: true },
  });
  if (!e) return { erro: "Tienda no encontrada." };
  let criados = 0;
  const erros: string[] = [];
  for (const [i, r] of filas.slice(0, 500).entries()) {
    if (!r.titulo?.trim()) {
      erros.push(`Fila ${i + 1}: falta título`);
      continue;
    }
    const tipo = TIPOS_VALIDOS.includes(r.tipo) ? r.tipo : "otro";
    try {
      const a = await prisma.mkt_anuncio.create({
        data: {
          empresa_id: empresaId,
          titulo: r.titulo.trim().slice(0, 160),
          tipo,
          marca: r.marca?.slice(0, 60) || null,
          modelo: r.modelo?.slice(0, 80) || null,
          ano: r.ano ?? null,
          horas_km: r.horas_km ?? null,
          unidade_uso: r.unidade_uso === "km" ? "km" : r.horas_km ? "h" : null,
          condicao: "USADO",
          preco: r.preco != null ? r.preco : null,
          moeda: r.moeda === "UYU" ? "UYU" : "USD",
          preco_consultar: r.preco == null,
          descricao: r.descricao?.slice(0, 5000) || null,
          departamento: r.departamento?.slice(0, 40) || null,
          cidade: r.cidade?.slice(0, 120) || null,
          video_url: r.video_url?.slice(0, 300) || null,
          status: rascunho ? "BORRADOR" : "ACTIVO",
        },
      });
      const fotos = (r.fotos ?? [])
        .map((f) => f.trim())
        .filter(Boolean)
        .slice(0, 12);
      if (fotos.length)
        await prisma.mkt_anuncio_foto.createMany({
          data: fotos.map((p, j) => ({ anuncio_id: a.id, image_path: p.slice(0, 255), ordem: j })),
        });
      criados++;
    } catch (err: any) {
      erros.push(`Fila ${i + 1}: ${err?.message?.slice(0, 80) ?? "error"}`);
    }
  }
  return { ok: true, criados, erros };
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
