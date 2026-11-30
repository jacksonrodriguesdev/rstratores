// Lógica de servidor do AGRO PARTS Marketplace (acesso ao banco via Prisma).
// As server functions client-callable ficam em marketplace.ts.
import { prisma } from "./prisma";

export type FiltroAnuncios = {
  tipo?: string | null;
  marca?: string | null;
  departamento?: string | null;
  anoMin?: number | null;
  precoMax?: number | null;
  q?: string | null;
  orden?: "recientes" | "precio_asc" | "precio_desc" | null;
  pagina?: number;
  porPagina?: number;
};

const INCLUIR_CARD = {
  fotos: { orderBy: { ordem: "asc" as const }, take: 8 },
  empresa: { select: { handle: true, nome: true, verificada: true, logo_url: true } },
};

function destaqueAtivo() {
  return { gt: new Date() };
}

// Lista pública: só anúncios ATIVOS de empresas ativas. Destacados primeiro.
export async function listarAnuncios(f: FiltroAnuncios) {
  const porPagina = Math.min(Math.max(f.porPagina ?? 24, 1), 60);
  const pagina = Math.max(f.pagina ?? 1, 1);
  const where: any = { status: "ACTIVO", empresa: { is: { ativa: true } } };
  if (f.tipo) where.tipo = f.tipo;
  if (f.marca) where.marca = f.marca;
  if (f.departamento) where.departamento = f.departamento;
  if (f.anoMin) where.ano = { gte: f.anoMin };
  if (f.precoMax) where.preco = { lte: f.precoMax };
  if (f.q) {
    where.OR = [
      { titulo: { contains: f.q } },
      { marca: { contains: f.q } },
      { modelo: { contains: f.q } },
    ];
  }
  const orderBy: any[] = [{ destaque_ate: { sort: "desc", nulls: "last" } }];
  if (f.orden === "precio_asc") orderBy.push({ preco: "asc" });
  else if (f.orden === "precio_desc") orderBy.push({ preco: "desc" });
  else orderBy.push({ updated_at: "desc" }); // "recientes" = recém-publicados ou renovados

  const [total, itens] = await Promise.all([
    prisma.mkt_anuncio.count({ where }),
    prisma.mkt_anuncio.findMany({
      where,
      include: INCLUIR_CARD,
      orderBy,
      skip: (pagina - 1) * porPagina,
      take: porPagina,
    }),
  ]);
  return { total, pagina, porPagina, itens: itens.map(cartao) };
}

function cartao(a: any) {
  return {
    id: a.id,
    titulo: a.titulo,
    tipo: a.tipo,
    marca: a.marca,
    ano: a.ano,
    horasKm: a.horas_km,
    unidadeUso: a.unidade_uso,
    departamento: a.departamento,
    cidade: a.cidade,
    preco: a.preco ? Number(a.preco) : null,
    moeda: a.moeda,
    precoConsultar: a.preco_consultar,
    destaque: a.destaque_ate ? new Date(a.destaque_ate) > new Date() : false,
    foto: a.fotos?.[0]?.image_path ?? null,
    fotos: (a.fotos ?? []).map((f: any) => f.image_path),
    empresa: a.empresa
      ? { handle: a.empresa.handle, nome: a.empresa.nome, verificada: a.empresa.verificada }
      : null,
  };
}

// Detalhe do anúncio (qualquer status, mas só mostra ao público se ATIVO — a rota decide).
export async function getAnuncio(id: number) {
  const a = await prisma.mkt_anuncio.findUnique({
    where: { id },
    include: {
      fotos: { orderBy: { ordem: "asc" } },
      empresa: true,
    },
  });
  if (!a) return null;
  return {
    ...cartao(a),
    modelo: a.modelo,
    condicao: a.condicao,
    potencia: a.potencia,
    descricao: a.descricao,
    status: a.status,
    views: a.views,
    videoUrl: a.video_url,
    fotos: a.fotos.map((f) => f.image_path),
    empresaFull: a.empresa,
  };
}

// Perfil público da empresa pelo @handle (sem o @). userId = quem está vendo (p/ "seguindo").
export async function getEmpresaPorHandle(handle: string, userId?: number | null) {
  const h = handle.replace(/^@/, "").toLowerCase();
  const e = await prisma.mkt_empresa.findUnique({
    where: { handle: h },
    include: {
      anuncios: {
        where: { status: "ACTIVO" },
        include: INCLUIR_CARD,
        orderBy: [{ destaque_ate: { sort: "desc", nulls: "last" } }, { created_at: "desc" }],
      },
      _count: { select: { seguidores: true, anuncios: { where: { status: "ACTIVO" } } } },
    },
  });
  if (!e || !e.ativa) return null;
  const rel = userId
    ? await prisma.mkt_seguidor.findFirst({
        where: { empresa_id: e.id, user_id: userId },
        select: { id: true, notificar: true },
      })
    : null;
  const seguindo = rel != null;
  const notificar = rel?.notificar ?? true;
  const propia = userId ? e.user_id === userId : false;
  const aval = await resumoAvaliacoes(e.id, userId ?? null);
  const avaliacoes = await listarAvaliacoes(e.id);
  return {
    seguindo,
    notificar,
    propia,
    avaliacaoMedia: aval.media,
    avaliacaoTotal: aval.total,
    minhaEstrela: aval.minhaEstrela,
    avaliacoes,
    id: e.id,
    handle: e.handle,
    nome: e.nome,
    bio: e.bio,
    logoUrl: e.logo_url,
    capaUrl: e.capa_url,
    corTema: e.cor_tema,
    telefoneWa: e.telefone_wa,
    web: e.web,
    ubicacion: e.ubicacion,
    departamento: e.departamento,
    mapsUrl: e.maps_url,
    verificada: e.verificada,
    plano: e.plano,
    desde: e.created_at,
    seguidores: e._count.seguidores,
    totalMaquinas: e._count.anuncios,
    anuncios: e.anuncios.map(cartao),
  };
}

// Seguir/deixar de seguir uma empresa. Retorna o estado novo e a contagem.
export async function seguirEmpresa(empresaId: number, userId: number) {
  if (await usuarioBloqueado(userId)) {
    const seguidores = await prisma.mkt_seguidor.count({ where: { empresa_id: empresaId } });
    return { seguindo: false, notificar: false, seguidores };
  }
  // Ninguém pode seguir a própria loja.
  const dona = await prisma.mkt_empresa.findFirst({
    where: { id: empresaId, user_id: userId },
    select: { id: true },
  });
  if (dona) {
    const seguidores = await prisma.mkt_seguidor.count({ where: { empresa_id: empresaId } });
    return { seguindo: false, seguidores, propia: true as const };
  }
  const existe = await prisma.mkt_seguidor.findFirst({
    where: { empresa_id: empresaId, user_id: userId },
    select: { id: true },
  });
  if (existe) {
    await prisma.mkt_seguidor.delete({ where: { id: existe.id } });
  } else {
    await prisma.mkt_seguidor.create({ data: { empresa_id: empresaId, user_id: userId } });
  }
  const seguidores = await prisma.mkt_seguidor.count({ where: { empresa_id: empresaId } });
  return { seguindo: !existe, notificar: !existe, seguidores };
}

// Liga/desliga o sininho (push ao publicar) de quem já segue a empresa.
export async function definirNotificar(empresaId: number, userId: number, on: boolean) {
  const r = await prisma.mkt_seguidor.updateMany({
    where: { empresa_id: empresaId, user_id: userId },
    data: { notificar: on },
  });
  return { ok: r.count > 0, notificar: on };
}

// Avisa (push) os seguidores com o sininho ligado quando a loja publica uma máquina nova.
// Nunca derruba a publicação: roda em segundo plano e engole erros.
export async function notificarSeguidores(empresaId: number, anuncioId: number, titulo: string) {
  try {
    const empresa = await prisma.mkt_empresa.findUnique({
      where: { id: empresaId },
      select: { nome: true, handle: true },
    });
    if (!empresa) return;
    const segs = await prisma.mkt_seguidor.findMany({
      where: { empresa_id: empresaId, notificar: true },
      select: { user_id: true },
    });
    const userIds = segs.map((s) => s.user_id);
    if (!userIds.length) return;
    const { enviarPush } = await import("./push.server");
    await enviarPush(
      { tipo: "usuarios", userIds },
      {
        titulo: `${empresa.nome} publicó una máquina`,
        texto: titulo,
        url: `/maquina/${anuncioId}`,
        tag: `mkt-empresa-${empresaId}`,
      },
      "marketplace_seguir",
    );
  } catch {
    /* notificação nunca quebra a publicação */
  }
}

// Métrica: registra clique no WhatsApp ou view (não bloqueia a navegação).
export async function registrarLead(anuncioId: number, tipo: "whatsapp" | "view") {
  try {
    await prisma.mkt_lead.create({ data: { anuncio_id: anuncioId, tipo } });
    if (tipo === "view") {
      await prisma.mkt_anuncio.update({
        where: { id: anuncioId },
        data: { views: { increment: 1 } },
      });
    }
  } catch {
    /* métrica nunca quebra a página */
  }
}

// ===== PAINEL DO VENDEDOR =====

export function normalizaHandle(s: string) {
  return (s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 40);
}

// @handles que não podem ser registrados por lojas (evita se passar pelo site/admin).
const HANDLES_RESERVADOS = new Set([
  "admin",
  "administrador",
  "soporte",
  "suporte",
  "ayuda",
  "contacto",
  "marketplace",
  "agroparts",
  "agropartsuy",
  "login",
  "panel",
  "oficial",
  "staff",
  "moderador",
  "root",
  "sistema",
  "api",
  "www",
]);
export function handleReservado(handle: string) {
  return HANDLES_RESERVADOS.has(normalizaHandle(handle));
}

export async function empresaDoUsuario(userId: number) {
  return prisma.mkt_empresa.findUnique({ where: { user_id: userId } });
}

export async function handleDisponivel(handle: string, exceptoUserId?: number) {
  const h = normalizaHandle(handle);
  if (h.length < 3) return false;
  const e = await prisma.mkt_empresa.findUnique({
    where: { handle: h },
    select: { user_id: true },
  });
  return !e || e.user_id === exceptoUserId;
}

// Usuário bloqueado do marketplace (abuso). Bloqueia criar loja, avaliar, denunciar, seguir.
export async function usuarioBloqueado(userId: number) {
  const b = await prisma.mkt_bloqueio.findUnique({
    where: { user_id: userId },
    select: { id: true },
  });
  return b != null;
}

export async function criarEmpresa(
  userId: number,
  data: {
    handle: string;
    nome: string;
    bio?: string;
    telefone_wa?: string;
    ubicacion?: string;
    departamento?: string;
  },
) {
  if (await usuarioBloqueado(userId)) return { erro: "Tu cuenta no puede publicar." };
  const handle = normalizaHandle(data.handle);
  if (handle.length < 3) return { erro: "El usuario debe tener al menos 3 caracteres." };
  if (!data.nome?.trim()) return { erro: "El nombre es obligatorio." };
  if (handleReservado(handle)) return { erro: "Ese @usuario está reservado. Elegí otro." };
  if (!(await handleDisponivel(handle, userId))) return { erro: "Ese @usuario ya está en uso." };
  const existe = await prisma.mkt_empresa.findUnique({
    where: { user_id: userId },
    select: { id: true },
  });
  if (existe) return { erro: "Ya tenés una tienda." };
  const e = await prisma.mkt_empresa.create({
    data: {
      user_id: userId,
      handle,
      nome: data.nome.trim().slice(0, 120),
      bio: data.bio?.slice(0, 2000) || null,
      telefone_wa: data.telefone_wa?.replace(/\D/g, "").slice(0, 20) || null,
      ubicacion: data.ubicacion?.slice(0, 120) || null,
      departamento: data.departamento?.slice(0, 40) || null,
    },
  });
  await prisma.users.update({ where: { id: userId }, data: { role: "EMPRESA" } }).catch(() => {});
  return { empresa: e };
}

export async function atualizarEmpresa(
  userId: number,
  data: Partial<{
    nome: string;
    bio: string;
    telefone_wa: string;
    web: string;
    ubicacion: string;
    departamento: string;
    maps_url: string;
    cor_tema: string;
    logo_url: string;
    capa_url: string;
  }>,
) {
  const e = await empresaDoUsuario(userId);
  if (!e) return { erro: "No tenés tienda." };
  await prisma.mkt_empresa.update({
    where: { id: e.id },
    data: {
      nome: data.nome?.trim().slice(0, 120) ?? undefined,
      bio: data.bio?.slice(0, 2000) ?? undefined,
      telefone_wa:
        data.telefone_wa !== undefined
          ? data.telefone_wa.replace(/\D/g, "").slice(0, 20)
          : undefined,
      web: data.web?.slice(0, 200) ?? undefined,
      ubicacion: data.ubicacion?.slice(0, 120) ?? undefined,
      departamento: data.departamento?.slice(0, 40) ?? undefined,
      maps_url: data.maps_url?.slice(0, 500) ?? undefined,
      cor_tema: data.cor_tema?.slice(0, 9) ?? undefined,
      logo_url: data.logo_url ?? undefined,
      capa_url: data.capa_url ?? undefined,
    },
  });
  return { ok: true };
}

export async function meusAnuncios(userId: number) {
  const e = await empresaDoUsuario(userId);
  if (!e) return { empresa: null, anuncios: [] as any[] };
  const [anuncios, nSeguidores] = await Promise.all([
    prisma.mkt_anuncio.findMany({
      where: { empresa_id: e.id },
      include: {
        fotos: { orderBy: { ordem: "asc" }, take: 1 },
        _count: { select: { fotos: true, favoritos: true } },
      },
      orderBy: { updated_at: "desc" },
    }),
    prisma.mkt_seguidor.count({ where: { empresa_id: e.id } }),
  ]);
  const ids = anuncios.map((a) => a.id);
  // Contatos no WhatsApp por anúncio (lead tipo "whatsapp").
  const leads = ids.length
    ? await prisma.mkt_lead.groupBy({
        by: ["anuncio_id"],
        where: { anuncio_id: { in: ids }, tipo: "whatsapp" },
        _count: true,
      })
    : [];
  const mapaLeads: Record<number, number> = {};
  for (const l of leads) mapaLeads[l.anuncio_id] = l._count;
  const totalContatos = Object.values(mapaLeads).reduce((a, b) => a + b, 0);
  return {
    empresa: {
      id: e.id,
      handle: e.handle,
      nome: e.nome,
      verificada: e.verificada,
      plano: e.plano,
      limite: e.limite_anuncios,
      logo_url: e.logo_url,
      seguidores: nSeguidores,
      contatos: totalContatos,
    },
    anuncios: anuncios.map((a) => ({
      id: a.id,
      titulo: a.titulo,
      status: a.status,
      motivoRechazo: a.motivo_rechazo,
      preco: a.preco ? Number(a.preco) : null,
      moeda: a.moeda,
      views: a.views,
      contatos: mapaLeads[a.id] ?? 0,
      favoritos: a._count.favoritos,
      nFotos: a._count.fotos,
      foto: a.fotos[0]?.image_path ?? null,
    })),
  };
}

export type DadosAnuncio = {
  id?: number;
  titulo: string;
  tipo: string;
  marca?: string | null;
  modelo?: string | null;
  ano?: number | null;
  horas_km?: number | null;
  unidade_uso?: string | null;
  condicao?: string;
  potencia?: string | null;
  preco?: number | null;
  moeda?: string;
  preco_consultar?: boolean;
  descricao?: string | null;
  departamento?: string | null;
  cidade?: string | null;
  video_url?: string | null;
  rascunho?: boolean;
  fotos?: string[];
};

export async function salvarAnuncio(userId: number, d: DadosAnuncio) {
  const e = await empresaDoUsuario(userId);
  if (!e) return { erro: "Primero creá tu tienda." };
  if (!d.titulo?.trim()) return { erro: "El título es obligatorio." };
  if (!d.tipo) return { erro: "Elegí el tipo de máquina." };
  const base = {
    titulo: d.titulo.trim().slice(0, 160),
    tipo: d.tipo,
    marca: d.marca?.slice(0, 60) || null,
    modelo: d.modelo?.slice(0, 80) || null,
    ano: d.ano ?? null,
    horas_km: d.horas_km ?? null,
    unidade_uso: d.unidade_uso || null,
    condicao: d.condicao === "NUEVO" ? "NUEVO" : "USADO",
    potencia: d.potencia?.slice(0, 40) || null,
    preco: d.preco != null && !d.preco_consultar ? d.preco : null,
    moeda: d.moeda === "UYU" ? "UYU" : "USD",
    preco_consultar: !!d.preco_consultar,
    descricao: d.descricao?.slice(0, 5000) || null,
    departamento: d.departamento?.slice(0, 40) || null,
    cidade: d.cidade?.slice(0, 120) || null,
    video_url: d.video_url?.trim().slice(0, 300) || null,
  };
  let anuncioId: number;
  if (d.id) {
    const dono = await prisma.mkt_anuncio.findFirst({
      where: { id: d.id, empresa_id: e.id },
      select: { id: true, status: true, preco: true, moeda: true },
    });
    if (!dono) return { erro: "Anuncio no encontrado." };
    // Editar um rejeitado, ou publicar um rascunho, volta ao ar (limpa o motivo).
    const extra =
      dono.status === "RECHAZADO" || (dono.status === "BORRADOR" && !d.rascunho)
        ? { status: "ACTIVO", motivo_rechazo: null }
        : {};
    await prisma.mkt_anuncio.update({ where: { id: d.id }, data: { ...base, ...extra } });
    anuncioId = d.id;
    // Baixa de preço (mesma moeda): avisa quem favoritou.
    const antigo = dono.preco != null ? Number(dono.preco) : null;
    if (
      antigo != null &&
      base.preco != null &&
      base.moeda === dono.moeda &&
      base.preco < antigo &&
      dono.status === "ACTIVO"
    )
      void notificarBajaPrecio(d.id, base.titulo, antigo, base.preco, base.moeda);
  } else {
    const criado = await prisma.mkt_anuncio.create({
      data: { ...base, empresa_id: e.id, status: d.rascunho ? "BORRADOR" : "ACTIVO" },
    });
    anuncioId = criado.id;
  }
  // Fotos: substitui a galeria pelas enviadas (na ordem).
  if (d.fotos) {
    await prisma.mkt_anuncio_foto.deleteMany({ where: { anuncio_id: anuncioId } });
    if (d.fotos.length) {
      await prisma.mkt_anuncio_foto.createMany({
        data: d.fotos
          .slice(0, 12)
          .map((p, i) => ({ anuncio_id: anuncioId, image_path: p, ordem: i })),
      });
    }
  }
  // Máquina nova (não rascunho): avisa seguidores (sininho) e alertas de busca que batem.
  if (!d.id && !d.rascunho) {
    void notificarSeguidores(e.id, anuncioId, base.titulo);
    void notificarAlertas(anuncioId);
  }
  return { ok: true, id: anuncioId };
}

export async function getAnuncioParaEditar(userId: number, id: number) {
  const e = await empresaDoUsuario(userId);
  if (!e) return null;
  const a = await prisma.mkt_anuncio.findFirst({
    where: { id, empresa_id: e.id },
    include: { fotos: { orderBy: { ordem: "asc" } } },
  });
  if (!a) return null;
  return {
    id: a.id,
    titulo: a.titulo,
    tipo: a.tipo,
    marca: a.marca,
    modelo: a.modelo,
    ano: a.ano,
    horas_km: a.horas_km,
    unidade_uso: a.unidade_uso,
    condicao: a.condicao,
    potencia: a.potencia,
    preco: a.preco ? Number(a.preco) : null,
    moeda: a.moeda,
    preco_consultar: a.preco_consultar,
    descricao: a.descricao,
    departamento: a.departamento,
    cidade: a.cidade,
    video_url: a.video_url,
    fotos: a.fotos.map((f) => f.image_path),
  };
}

export async function mudarStatusAnuncio(userId: number, id: number, status: string) {
  const e = await empresaDoUsuario(userId);
  if (!e) return { erro: "Sin tienda." };
  const ok = ["ACTIVO", "PAUSADO", "VENDIDO"].includes(status);
  if (!ok) return { erro: "Estado inválido." };
  const r = await prisma.mkt_anuncio.updateMany({
    where: { id, empresa_id: e.id },
    data: { status },
  });
  return { ok: r.count > 0 };
}

// Atividade dos últimos 14 dias (visitas e contatos no WhatsApp) para o gráfico do painel.
export async function estatisticasVendedor(userId: number) {
  const e = await empresaDoUsuario(userId);
  if (!e) return { dias: [] as Array<{ dia: string; views: number; whatsapp: number }> };
  const ids = (
    await prisma.mkt_anuncio.findMany({ where: { empresa_id: e.id }, select: { id: true } })
  ).map((a) => a.id);
  const DIAS = 14;
  const base: Array<{ dia: string; views: number; whatsapp: number }> = [];
  const hoje = new Date();
  for (let i = DIAS - 1; i >= 0; i--) {
    const d = new Date(hoje);
    d.setDate(hoje.getDate() - i);
    base.push({ dia: d.toISOString().slice(0, 10), views: 0, whatsapp: 0 });
  }
  if (!ids.length) return { dias: base };
  const marcas = ids.map(() => "?").join(",");
  const rows = await prisma.$queryRawUnsafe<Array<{ dia: Date; tipo: string; n: bigint }>>(
    `SELECT DATE(created_at) AS dia, tipo, COUNT(*) AS n
     FROM mkt_lead
     WHERE anuncio_id IN (${marcas}) AND created_at >= DATE_SUB(CURDATE(), INTERVAL ${DIAS - 1} DAY)
     GROUP BY DATE(created_at), tipo`,
    ...ids,
  );
  const mapa = new Map(base.map((b) => [b.dia, b]));
  for (const r of rows) {
    const chave = new Date(r.dia).toISOString().slice(0, 10);
    const b = mapa.get(chave);
    if (b) {
      if (r.tipo === "whatsapp") b.whatsapp = Number(r.n);
      else b.views += Number(r.n);
    }
  }
  return { dias: base };
}

// Renovar: sobe o anúncio para o topo de "recientes" (atualiza updated_at).
export async function renovarAnuncio(userId: number, id: number) {
  const e = await empresaDoUsuario(userId);
  if (!e) return { erro: "Sin tienda." };
  const r = await prisma.$executeRawUnsafe(
    "UPDATE mkt_anuncio SET updated_at = NOW(3) WHERE id = ? AND empresa_id = ?",
    id,
    e.id,
  );
  return { ok: r > 0 };
}

export async function deletarAnuncio(userId: number, id: number) {
  const e = await empresaDoUsuario(userId);
  if (!e) return { erro: "Sin tienda." };
  const r = await prisma.mkt_anuncio.deleteMany({ where: { id, empresa_id: e.id } });
  return { ok: r.count > 0 };
}

// ===== FAVORITOS (coração) =====
export async function alternarFavorito(userId: number, anuncioId: number) {
  const existe = await prisma.mkt_favorito.findUnique({
    where: { user_id_anuncio_id: { user_id: userId, anuncio_id: anuncioId } },
    select: { id: true },
  });
  if (existe) {
    await prisma.mkt_favorito.delete({ where: { id: existe.id } });
    return { favorito: false };
  }
  await prisma.mkt_favorito
    .create({ data: { user_id: userId, anuncio_id: anuncioId } })
    .catch(() => {});
  return { favorito: true };
}

export async function idsFavoritos(userId: number): Promise<number[]> {
  const rows = await prisma.mkt_favorito.findMany({
    where: { user_id: userId },
    select: { anuncio_id: true },
  });
  return rows.map((r) => r.anuncio_id);
}

export async function meusFavoritos(userId: number) {
  const favs = await prisma.mkt_favorito.findMany({
    where: {
      user_id: userId,
      anuncio: { is: { status: "ACTIVO", empresa: { is: { ativa: true } } } },
    },
    include: { anuncio: { include: INCLUIR_CARD } },
    orderBy: { created_at: "desc" },
    take: 100,
  });
  return favs.map((f) => cartao(f.anuncio));
}

// ===== DENÚNCIAS (reportar anúncio) =====
const MOTIVOS_DENUNCIA = ["fraude", "vendido", "spam", "ofensivo", "otro"];

export async function criarDenuncia(
  anuncioId: number,
  userId: number | null,
  motivo: string,
  texto?: string | null,
) {
  if (userId && (await usuarioBloqueado(userId))) return { ok: true };
  const a = await prisma.mkt_anuncio.findUnique({ where: { id: anuncioId }, select: { id: true } });
  if (!a) return { erro: "Anuncio no encontrado." };
  await prisma.mkt_denuncia.create({
    data: {
      anuncio_id: anuncioId,
      user_id: userId,
      motivo: MOTIVOS_DENUNCIA.includes(motivo) ? motivo : "otro",
      texto: texto?.slice(0, 500) || null,
    },
  });
  return { ok: true };
}

export async function contarDenunciasPendentes() {
  return prisma.mkt_denuncia.count({ where: { status: "PENDIENTE" } });
}

export async function listarDenuncias(status?: string | null) {
  const ds = await prisma.mkt_denuncia.findMany({
    where: status ? { status } : {},
    include: {
      anuncio: {
        select: {
          id: true,
          titulo: true,
          status: true,
          empresa: { select: { handle: true, nome: true } },
        },
      },
    },
    orderBy: { created_at: "desc" },
    take: 200,
  });
  return ds.map((d) => ({
    id: d.id,
    motivo: d.motivo,
    texto: d.texto,
    status: d.status,
    creado: d.created_at,
    anuncio: d.anuncio
      ? {
          id: d.anuncio.id,
          titulo: d.anuncio.titulo,
          status: d.anuncio.status,
          empresa: d.anuncio.empresa,
        }
      : null,
  }));
}

export async function resolverDenuncia(id: number) {
  await prisma.mkt_denuncia.update({ where: { id }, data: { status: "REVISADO" } });
  return { ok: true };
}

// ===== AVALIAÇÕES (estrelas da loja) =====
export async function avaliarEmpresa(
  empresaId: number,
  userId: number,
  estrelas: number,
  comentario?: string | null,
) {
  if (await usuarioBloqueado(userId)) return { erro: "Tu cuenta está bloqueada." };
  const dona = await prisma.mkt_empresa.findFirst({
    where: { id: empresaId, user_id: userId },
    select: { id: true },
  });
  if (dona) return { erro: "No podés calificar tu propia tienda." };
  const e = Math.max(1, Math.min(5, Math.trunc(estrelas)));
  await prisma.mkt_avaliacao.upsert({
    where: { empresa_id_user_id: { empresa_id: empresaId, user_id: userId } },
    create: {
      empresa_id: empresaId,
      user_id: userId,
      estrelas: e,
      comentario: comentario?.slice(0, 500) || null,
    },
    update: { estrelas: e, comentario: comentario?.slice(0, 500) || null },
  });
  return { ok: true, estrelas: e };
}

export async function resumoAvaliacoes(empresaId: number, userId?: number | null) {
  const [agg, mine] = await Promise.all([
    prisma.mkt_avaliacao.aggregate({
      where: { empresa_id: empresaId },
      _avg: { estrelas: true },
      _count: true,
    }),
    userId
      ? prisma.mkt_avaliacao.findFirst({
          where: { empresa_id: empresaId, user_id: userId },
          select: { estrelas: true },
        })
      : null,
  ]);
  return {
    media: agg._avg.estrelas ? Number(agg._avg.estrelas.toFixed(1)) : 0,
    total: agg._count,
    minhaEstrela: mine?.estrelas ?? 0,
  };
}

export async function listarAvaliacoes(empresaId: number) {
  const rows = await prisma.mkt_avaliacao.findMany({
    where: { empresa_id: empresaId, comentario: { not: null } },
    orderBy: { created_at: "desc" },
    take: 20,
  });
  return rows.map((r) => ({
    id: r.id,
    estrelas: r.estrelas,
    comentario: r.comentario,
    resposta: r.resposta,
    fecha: r.created_at,
  }));
}

// Dono responde a uma avaliação da sua loja.
export async function responderAvaliacao(userId: number, avaliacaoId: number, texto: string) {
  const e = await empresaDoUsuario(userId);
  if (!e) return { erro: "Sin tienda." };
  const r = await prisma.mkt_avaliacao.updateMany({
    where: { id: avaliacaoId, empresa_id: e.id },
    data: { resposta: texto?.slice(0, 500) || null },
  });
  return { ok: r.count > 0 };
}

// Pedido de verificação do selo (RUT/documento).
export async function solicitarVerificacao(
  userId: number,
  data: { documento?: string; nombre?: string },
) {
  const e = await empresaDoUsuario(userId);
  if (!e) return { erro: "Sin tienda." };
  if (e.verificada) return { erro: "Tu tienda ya está verificada." };
  await prisma.mkt_verificacao.upsert({
    where: { empresa_id: e.id },
    create: {
      empresa_id: e.id,
      documento: data.documento?.slice(0, 120) || null,
      nombre: data.nombre?.slice(0, 160) || null,
      status: "PENDIENTE",
    },
    update: {
      documento: data.documento?.slice(0, 120) || null,
      nombre: data.nombre?.slice(0, 160) || null,
      status: "PENDIENTE",
    },
  });
  return { ok: true };
}

export async function estadoVerificacion(userId: number) {
  const e = await empresaDoUsuario(userId);
  if (!e) return null;
  if (e.verificada) return { status: "APROBADO" as const };
  const v = await prisma.mkt_verificacao.findUnique({
    where: { empresa_id: e.id },
    select: { status: true },
  });
  return v ? { status: v.status } : null;
}

// ===== ALERTAS DE BUSCA (push quando entra máquina que bate) =====
export async function criarAlerta(
  userId: number,
  f: {
    tipo?: string | null;
    marca?: string | null;
    departamento?: string | null;
    precoMax?: number | null;
    q?: string | null;
  },
) {
  await prisma.mkt_alerta.create({
    data: {
      user_id: userId,
      tipo: f.tipo?.slice(0, 30) || null,
      marca: f.marca?.slice(0, 60) || null,
      departamento: f.departamento?.slice(0, 40) || null,
      preco_max: f.precoMax ?? null,
      q: f.q?.slice(0, 120) || null,
    },
  });
  return { ok: true };
}

export async function meusAlertas(userId: number) {
  const rows = await prisma.mkt_alerta.findMany({
    where: { user_id: userId },
    orderBy: { created_at: "desc" },
  });
  return rows.map((a) => ({
    id: a.id,
    tipo: a.tipo,
    marca: a.marca,
    departamento: a.departamento,
    precoMax: a.preco_max,
    q: a.q,
  }));
}

export async function borrarAlerta(userId: number, id: number) {
  const r = await prisma.mkt_alerta.deleteMany({ where: { id, user_id: userId } });
  return { ok: r.count > 0 };
}

// Dispara push aos donos de alertas que batem com o anúncio novo. Em segundo plano.
export async function notificarAlertas(anuncioId: number) {
  try {
    const a = await prisma.mkt_anuncio.findUnique({
      where: { id: anuncioId },
      select: {
        id: true,
        titulo: true,
        tipo: true,
        marca: true,
        departamento: true,
        preco: true,
        empresa_id: true,
      },
    });
    if (!a) return;
    const alertas = await prisma.mkt_alerta.findMany({ take: 2000 });
    const texto = `${a.titulo}`.toLowerCase();
    const marca = (a.marca ?? "").toLowerCase();
    const preco = a.preco ? Number(a.preco) : null;
    const userIds = alertas
      .filter((al) => {
        if (al.tipo && al.tipo !== a.tipo) return false;
        if (al.marca && !marca.includes(al.marca.toLowerCase())) return false;
        if (al.departamento && al.departamento !== a.departamento) return false;
        if (al.preco_max != null && (preco == null || preco > al.preco_max)) return false;
        if (al.q && !texto.includes(al.q.toLowerCase()) && !marca.includes(al.q.toLowerCase()))
          return false;
        return true;
      })
      .map((al) => al.user_id);
    if (!userIds.length) return;
    const { enviarPush } = await import("./push.server");
    await enviarPush(
      { tipo: "usuarios", userIds },
      {
        titulo: "Nueva máquina que buscabas",
        texto: a.titulo,
        url: `/maquina/${a.id}`,
        tag: `mkt-alerta-${a.id}`,
      },
      "marketplace_alerta",
    );
  } catch {
    /* alerta nunca quebra a publicação */
  }
}

// Dados ricos de até 4 máquinas para o comparador (lado a lado).
export async function anunciosParaComparar(ids: number[]) {
  const limpos = [...new Set(ids)].filter((n) => Number.isInteger(n)).slice(0, 4);
  if (!limpos.length) return [];
  const itens = await prisma.mkt_anuncio.findMany({
    where: { id: { in: limpos }, status: "ACTIVO", empresa: { is: { ativa: true } } },
    include: {
      fotos: { orderBy: { ordem: "asc" }, take: 1 },
      empresa: { select: { handle: true, nome: true, telefone_wa: true, verificada: true } },
    },
  });
  const mapa = new Map(
    itens.map((a) => [
      a.id,
      {
        id: a.id,
        titulo: a.titulo,
        tipo: a.tipo,
        marca: a.marca,
        modelo: a.modelo,
        ano: a.ano,
        horasKm: a.horas_km,
        unidadeUso: a.unidade_uso,
        condicao: a.condicao,
        potencia: a.potencia,
        preco: a.preco ? Number(a.preco) : null,
        moeda: a.moeda,
        precoConsultar: a.preco_consultar,
        departamento: a.departamento,
        cidade: a.cidade,
        foto: a.fotos[0]?.image_path ?? null,
        empresa: a.empresa,
      },
    ]),
  );
  return limpos.map((id) => mapa.get(id)).filter(Boolean) as any[];
}

// Preço de referência: mediana/média de máquinas similares ativas (mesmo tipo/marca/moeda).
export async function precioReferencia(
  tipo: string,
  marca: string | null,
  moeda: string,
  excluirId: number,
) {
  const where: any = {
    status: "ACTIVO",
    empresa: { is: { ativa: true } },
    tipo,
    preco_consultar: false,
    preco: { not: null },
    moeda,
    id: { not: excluirId },
  };
  if (marca) where.marca = marca;
  const rows = await prisma.mkt_anuncio.findMany({ where, select: { preco: true } });
  if (rows.length < 3) return null; // poucos dados para uma referência confiável
  const precos = rows.map((r) => Number(r.preco)).sort((a, b) => a - b);
  const mediana = precos[Math.floor(precos.length / 2)];
  const promedio = Math.round(precos.reduce((s, x) => s + x, 0) / precos.length);
  return { promedio, mediana, n: precos.length };
}

// Recomendações: baseadas nos tipos/marcas que o usuário favoritou (ou recentes se não houver).
export async function recomendaciones(userId: number | null) {
  let tipos: string[] = [];
  let marcas: string[] = [];
  let excluir: number[] = [];
  if (userId) {
    const favs = await prisma.mkt_favorito.findMany({
      where: { user_id: userId },
      include: { anuncio: { select: { id: true, tipo: true, marca: true } } },
      take: 40,
    });
    excluir = favs.map((f) => f.anuncio_id);
    tipos = [...new Set(favs.map((f) => f.anuncio.tipo).filter(Boolean))];
    marcas = [...new Set(favs.map((f) => f.anuncio.marca).filter(Boolean))] as string[];
  }
  const where: any = { status: "ACTIVO", empresa: { is: { ativa: true } } };
  if (excluir.length) where.id = { notIn: excluir };
  if (tipos.length || marcas.length) {
    where.OR = [];
    if (tipos.length) where.OR.push({ tipo: { in: tipos } });
    if (marcas.length) where.OR.push({ marca: { in: marcas } });
  }
  const itens = await prisma.mkt_anuncio.findMany({
    where,
    include: INCLUIR_CARD,
    orderBy: [{ destaque_ate: { sort: "desc", nulls: "last" } }, { updated_at: "desc" }],
    take: 8,
  });
  return { personalizado: tipos.length > 0 || marcas.length > 0, itens: itens.map(cartao) };
}

// Avisa (push) quem favoritou o anúncio que o preço baixou.
export async function notificarBajaPrecio(
  anuncioId: number,
  titulo: string,
  antigo: number,
  novo: number,
  moeda: string,
) {
  try {
    const favs = await prisma.mkt_favorito.findMany({
      where: { anuncio_id: anuncioId },
      select: { user_id: true },
    });
    const userIds = favs.map((f) => f.user_id);
    if (!userIds.length) return;
    const sym = moeda === "USD" ? "US$" : "$U";
    const { enviarPush } = await import("./push.server");
    await enviarPush(
      { tipo: "usuarios", userIds },
      {
        titulo: "¡Bajó de precio!",
        texto: `${titulo}: ${sym} ${antigo.toLocaleString("es-UY")} → ${sym} ${novo.toLocaleString("es-UY")}`,
        url: `/maquina/${anuncioId}`,
        tag: `mkt-baja-${anuncioId}`,
      },
      "marketplace_baja_precio",
    );
  } catch {
    /* nunca quebra a edição */
  }
}

// Cards de uma lista de ids (para "visto recientemente"). Mantém só ATIVOS e na ordem pedida.
export async function anunciosPorIds(ids: number[]) {
  const limpos = [...new Set(ids)].filter((n) => Number.isInteger(n)).slice(0, 20);
  if (!limpos.length) return [];
  const itens = await prisma.mkt_anuncio.findMany({
    where: { id: { in: limpos }, status: "ACTIVO", empresa: { is: { ativa: true } } },
    include: INCLUIR_CARD,
  });
  const mapa = new Map(itens.map((a) => [a.id, cartao(a)]));
  return limpos.map((id) => mapa.get(id)).filter(Boolean) as ReturnType<typeof cartao>[];
}

// Máquinas similares (mesmo tipo, de empresas ativas), exceto a própria.
export async function anunciosSimilares(id: number, tipo: string) {
  const itens = await prisma.mkt_anuncio.findMany({
    where: { status: "ACTIVO", empresa: { is: { ativa: true } }, id: { not: id }, tipo },
    include: INCLUIR_CARD,
    orderBy: [{ destaque_ate: { sort: "desc", nulls: "last" } }, { created_at: "desc" }],
    take: 8,
  });
  return itens.map(cartao);
}

// ===== SEO: contagens por tipo e por departamento (páginas /maquinas) =====
const ATIVO_EMPRESA_ATIVA = { status: "ACTIVO", empresa: { is: { ativa: true } } } as const;

export async function conteoPorTipo(): Promise<Record<string, number>> {
  const rows = await prisma.mkt_anuncio.groupBy({
    by: ["tipo"],
    where: ATIVO_EMPRESA_ATIVA,
    _count: true,
  });
  const map: Record<string, number> = {};
  for (const r of rows) map[r.tipo] = r._count;
  return map;
}

export async function conteoPorDepartamento(tipo?: string | null): Promise<Record<string, number>> {
  const where: any = { ...ATIVO_EMPRESA_ATIVA, departamento: { not: null } };
  if (tipo) where.tipo = tipo;
  const rows = await prisma.mkt_anuncio.groupBy({
    by: ["departamento"],
    where,
    _count: true,
  });
  const map: Record<string, number> = {};
  for (const r of rows) if (r.departamento) map[r.departamento] = r._count;
  return map;
}

// Facetas pra montar os filtros (marcas e tipos com anúncios ativos).
export async function facetasAnuncios() {
  const marcas = await prisma.mkt_anuncio.groupBy({
    by: ["marca"],
    where: { status: "ACTIVO", marca: { not: null } },
    _count: true,
    orderBy: { _count: { marca: "desc" } },
    take: 30,
  });
  return { marcas: marcas.map((m) => m.marca).filter(Boolean) as string[] };
}
