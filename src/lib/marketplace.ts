// AGRO PARTS Marketplace — tipos, constantes e server functions (client-callable).
// Código puro (roda no site e no admin); a lógica de banco fica em marketplace.server.ts.
import { createServerFn } from "@tanstack/react-start";
import type { FiltroAnuncios } from "./marketplace.server";

// Tipos de máquina (valor guardado no banco + rótulo es/pt).
export const TIPOS_MAQUINA: Array<{ id: string; es: string; pt: string }> = [
  { id: "tractor", es: "Tractores", pt: "Tratores" },
  { id: "cosechadora", es: "Cosechadoras", pt: "Colheitadeiras" },
  { id: "pulverizadora", es: "Pulverizadoras", pt: "Pulverizadores" },
  { id: "implemento", es: "Implementos", pt: "Implementos" },
  { id: "sembradora", es: "Sembradoras", pt: "Plantadeiras" },
  { id: "camion", es: "Camiones", pt: "Caminhões" },
  { id: "otro", es: "Otros", pt: "Outros" },
];
export const tipoLabel = (id: string | null | undefined, idioma: "es" | "pt" = "es") =>
  TIPOS_MAQUINA.find((t) => t.id === id)?.[idioma] ?? id ?? "";

export const DEPARTAMENTOS_UY = [
  "Artigas",
  "Canelones",
  "Cerro Largo",
  "Colonia",
  "Durazno",
  "Flores",
  "Florida",
  "Lavalleja",
  "Maldonado",
  "Montevideo",
  "Paysandú",
  "Río Negro",
  "Rivera",
  "Rocha",
  "Salto",
  "San José",
  "Soriano",
  "Tacuarembó",
  "Treinta y Tres",
];

export const STATUS_ANUNCIO = ["PENDIENTE", "ACTIVO", "PAUSADO", "VENDIDO", "RECHAZADO"] as const;

// Tipos leves pro client (o que as telas consomem).
export type AnuncioCard = {
  id: number;
  titulo: string;
  tipo: string;
  marca: string | null;
  ano: number | null;
  horasKm: number | null;
  unidadeUso: string | null;
  departamento: string | null;
  cidade: string | null;
  preco: number | null;
  moeda: string;
  precoConsultar: boolean;
  destaque: boolean;
  foto: string | null;
  fotos: string[];
  empresa: { handle: string; nome: string; verificada: boolean } | null;
};

// ---- Server functions (o client chama estas) ----

export const listarAnunciosFn = createServerFn({ method: "GET" })
  .validator((d: FiltroAnuncios = {}) => d)
  .handler(async ({ data }) => {
    const { listarAnuncios } = await import("./marketplace.server");
    return listarAnuncios(data);
  });

export const getAnuncioFn = createServerFn({ method: "GET" })
  .validator((d: { id: number }) => ({ id: Number(d.id) }))
  .handler(async ({ data }) => {
    const { getAnuncio } = await import("./marketplace.server");
    return getAnuncio(data.id);
  });

export const similaresFn = createServerFn({ method: "GET" })
  .validator((d: { id: number; tipo: string }) => ({ id: Number(d.id), tipo: String(d.tipo) }))
  .handler(async ({ data }) => {
    const { anunciosSimilares } = await import("./marketplace.server");
    return anunciosSimilares(data.id, data.tipo);
  });

export const porIdsFn = createServerFn({ method: "GET" })
  .validator((d: { ids: number[] }) => ({ ids: (d.ids ?? []).map(Number) }))
  .handler(async ({ data }) => {
    const { anunciosPorIds } = await import("./marketplace.server");
    return anunciosPorIds(data.ids);
  });

export const compararFn = createServerFn({ method: "GET" })
  .validator((d: { ids: number[] }) => ({ ids: (d.ids ?? []).map(Number) }))
  .handler(async ({ data }) => {
    const { anunciosParaComparar } = await import("./marketplace.server");
    return anunciosParaComparar(data.ids);
  });

export const precioRefFn = createServerFn({ method: "GET" })
  .validator((d: { tipo: string; marca?: string | null; moeda: string; id: number }) => ({
    tipo: String(d.tipo),
    marca: d.marca ?? null,
    moeda: String(d.moeda),
    id: Number(d.id),
  }))
  .handler(async ({ data }) => {
    const { precioReferencia } = await import("./marketplace.server");
    return precioReferencia(data.tipo, data.marca, data.moeda, data.id);
  });

export const recomendacionesFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getSession } = await import("./auth.server");
  const s = await getSession();
  const { recomendaciones } = await import("./marketplace.server");
  return recomendaciones(s?.id ?? null);
});

export const getEmpresaFn = createServerFn({ method: "GET" })
  .validator((d: { handle: string }) => ({ handle: String(d.handle) }))
  .handler(async ({ data }) => {
    const { getSession } = await import("./auth.server");
    const { getEmpresaPorHandle } = await import("./marketplace.server");
    const s = await getSession();
    const empresa = await getEmpresaPorHandle(data.handle, s?.id ?? null);
    return empresa ? { ...empresa, logado: !!s } : null;
  });

// Seguir/deixar de seguir (precisa estar logado).
export const seguirFn = createServerFn({ method: "POST" })
  .validator((d: { empresaId: number }) => ({ empresaId: Number(d.empresaId) }))
  .handler(async ({ data }) => {
    const { getSession } = await import("./auth.server");
    const s = await getSession();
    if (!s) return { needLogin: true as const };
    const { seguirEmpresa } = await import("./marketplace.server");
    const r = await seguirEmpresa(data.empresaId, s.id);
    return { needLogin: false as const, ...r };
  });

// Liga/desliga o sininho (push quando a loja publica). Precisa estar logado e seguindo.
export const notificarFn = createServerFn({ method: "POST" })
  .validator((d: { empresaId: number; on: boolean }) => ({
    empresaId: Number(d.empresaId),
    on: !!d.on,
  }))
  .handler(async ({ data }) => {
    const { getSession } = await import("./auth.server");
    const s = await getSession();
    if (!s) return { needLogin: true as const };
    const { definirNotificar } = await import("./marketplace.server");
    return {
      needLogin: false as const,
      ...(await definirNotificar(data.empresaId, s.id, data.on)),
    };
  });

export const facetasFn = createServerFn({ method: "GET" }).handler(async () => {
  const { facetasAnuncios } = await import("./marketplace.server");
  return facetasAnuncios();
});

// SEO: contagem de máquinas por tipo e por departamento (páginas /maquinas).
export const conteoTiposFn = createServerFn({ method: "GET" }).handler(async () => {
  const { conteoPorTipo } = await import("./marketplace.server");
  return conteoPorTipo();
});

export const conteoDeptosFn = createServerFn({ method: "GET" })
  .validator((d: { tipo?: string | null } = {}) => ({ tipo: d.tipo ?? null }))
  .handler(async ({ data }) => {
    const { conteoPorDepartamento } = await import("./marketplace.server");
    return conteoPorDepartamento(data.tipo);
  });

// ===== Favoritos (coração) =====
export const alternarFavoritoFn = createServerFn({ method: "POST" })
  .validator((d: { anuncioId: number }) => ({ anuncioId: Number(d.anuncioId) }))
  .handler(async ({ data }) => {
    const { getSession } = await import("./auth.server");
    const s = await getSession();
    if (!s) return { needLogin: true as const };
    const { alternarFavorito } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await alternarFavorito(s.id, data.anuncioId)) };
  });

export const meusFavoritosFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getSession } = await import("./auth.server");
  const s = await getSession();
  if (!s) return { logado: false as const, itens: [] as AnuncioCard[] };
  const { meusFavoritos } = await import("./marketplace.server");
  return { logado: true as const, itens: (await meusFavoritos(s.id)) as AnuncioCard[] };
});

export const favoritosIdsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getSession } = await import("./auth.server");
  const s = await getSession();
  if (!s) return [] as number[];
  const { idsFavoritos } = await import("./marketplace.server");
  return idsFavoritos(s.id);
});

// ===== Reportar anúncio (denúncia) =====
export const MOTIVOS_REPORTE = ["fraude", "vendido", "spam", "ofensivo", "otro"] as const;

export const reportarAnuncioFn = createServerFn({ method: "POST" })
  .validator((d: { anuncioId: number; motivo: string; texto?: string }) => ({
    anuncioId: Number(d.anuncioId),
    motivo: String(d.motivo),
    texto: d.texto ? String(d.texto) : undefined,
  }))
  .handler(async ({ data }) => {
    const { getSession } = await import("./auth.server");
    const s = await getSession();
    const { criarDenuncia } = await import("./marketplace.server");
    return criarDenuncia(data.anuncioId, s?.id ?? null, data.motivo, data.texto);
  });

// ===== Avaliações (estrelas) =====
export const avaliarEmpresaFn = createServerFn({ method: "POST" })
  .validator((d: { empresaId: number; estrelas: number; comentario?: string }) => ({
    empresaId: Number(d.empresaId),
    estrelas: Number(d.estrelas),
    comentario: d.comentario ? String(d.comentario) : undefined,
  }))
  .handler(async ({ data }) => {
    const { getSession } = await import("./auth.server");
    const s = await getSession();
    if (!s) return { needLogin: true as const };
    const { avaliarEmpresa } = await import("./marketplace.server");
    return {
      needLogin: false as const,
      ...(await avaliarEmpresa(data.empresaId, s.id, data.estrelas, data.comentario)),
    };
  });

export const responderAvaliacaoFn = createServerFn({ method: "POST" })
  .validator((d: { id: number; texto: string }) => ({ id: Number(d.id), texto: String(d.texto) }))
  .handler(async ({ data }) => {
    const { getSession } = await import("./auth.server");
    const s = await getSession();
    if (!s) return { needLogin: true as const };
    const { responderAvaliacao } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await responderAvaliacao(s.id, data.id, data.texto)) };
  });

// ===== Verificação do selo =====
export const solicitarVerificacaoFn = createServerFn({ method: "POST" })
  .validator((d: { documento?: string; nombre?: string }) => d)
  .handler(async ({ data }) => {
    const { getSession } = await import("./auth.server");
    const s = await getSession();
    if (!s) return { needLogin: true as const };
    const { solicitarVerificacao } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await solicitarVerificacao(s.id, data)) };
  });

export const estadoVerificacionFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getSession } = await import("./auth.server");
  const s = await getSession();
  if (!s) return null;
  const { estadoVerificacion } = await import("./marketplace.server");
  return estadoVerificacion(s.id);
});

// ===== Alertas de busca =====
export const crearAlertaFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      tipo?: string | null;
      marca?: string | null;
      departamento?: string | null;
      precoMax?: number | null;
      q?: string | null;
    }) => d,
  )
  .handler(async ({ data }) => {
    const { getSession } = await import("./auth.server");
    const s = await getSession();
    if (!s) return { needLogin: true as const };
    const { criarAlerta } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await criarAlerta(s.id, data)) };
  });

export const misAlertasFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getSession } = await import("./auth.server");
  const s = await getSession();
  if (!s) return { logado: false as const, itens: [] as any[] };
  const { meusAlertas } = await import("./marketplace.server");
  return { logado: true as const, itens: await meusAlertas(s.id) };
});

export const borrarAlertaFn = createServerFn({ method: "POST" })
  .validator((d: { id: number }) => ({ id: Number(d.id) }))
  .handler(async ({ data }) => {
    const { getSession } = await import("./auth.server");
    const s = await getSession();
    if (!s) return { needLogin: true as const };
    const { borrarAlerta } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await borrarAlerta(s.id, data.id)) };
  });

// ===== Admin: denúncias =====
export const admDenunciasFn = createServerFn({ method: "GET" })
  .validator((d: { status?: string | null } = {}) => ({ status: d.status ?? null }))
  .handler(async ({ data }) => {
    await exigirAdmin();
    const { listarDenuncias } = await import("./marketplace.server");
    return listarDenuncias(data.status);
  });

export const admResolverDenunciaFn = createServerFn({ method: "POST" })
  .validator((d: { id: number }) => ({ id: Number(d.id) }))
  .handler(async ({ data }) => {
    await exigirAdmin();
    const { resolverDenuncia } = await import("./marketplace.server");
    return resolverDenuncia(data.id);
  });

// ===== Admin: bloqueio e verificações =====
export const admBloquearFn = createServerFn({ method: "POST" })
  .validator((d: { userId: number; bloquear: boolean; motivo?: string }) => ({
    userId: Number(d.userId),
    bloquear: !!d.bloquear,
    motivo: d.motivo ? String(d.motivo) : undefined,
  }))
  .handler(async ({ data }) => {
    await exigirAdmin();
    const admin = await import("./marketplace-admin.server");
    return data.bloquear
      ? admin.bloquearUsuario(data.userId, data.motivo)
      : admin.desbloquearUsuario(data.userId);
  });

export const admVerificacionesFn = createServerFn({ method: "GET" })
  .validator((d: { status?: string | null } = {}) => ({ status: d.status ?? null }))
  .handler(async ({ data }) => {
    await exigirAdmin();
    const { listarVerificaciones } = await import("./marketplace-admin.server");
    return listarVerificaciones(data.status);
  });

export const admResolverVerificacionFn = createServerFn({ method: "POST" })
  .validator((d: { id: number; aprobar: boolean }) => ({
    id: Number(d.id),
    aprobar: !!d.aprobar,
  }))
  .handler(async ({ data }) => {
    await exigirAdmin();
    const { resolverVerificacion } = await import("./marketplace-admin.server");
    return resolverVerificacion(data.id, data.aprobar);
  });

// ===== Admin: criação de anúncios em lote =====
export const admCriarLoteFn = createServerFn({ method: "POST" })
  .validator((d: { empresaId: number; filas: any[]; rascunho?: boolean }) => ({
    empresaId: Number(d.empresaId),
    filas: Array.isArray(d.filas) ? d.filas : [],
    rascunho: !!d.rascunho,
  }))
  .handler(async ({ data }) => {
    await exigirAdmin();
    const { criarAnunciosLote } = await import("./marketplace-admin.server");
    return criarAnunciosLote(data.empresaId, data.filas, data.rascunho);
  });

// ===== PAINEL DO VENDEDOR (precisa estar logado) =====

async function sessaoOuNull() {
  const { getSession } = await import("./auth.server");
  return getSession();
}

export const minhaEmpresaFn = createServerFn({ method: "GET" }).handler(async () => {
  const s = await sessaoOuNull();
  if (!s) return { logado: false as const };
  const { empresaDoUsuario } = await import("./marketplace.server");
  const e = await empresaDoUsuario(s.id);
  return { logado: true as const, nome: s.nome, empresa: e };
});

export const verificarHandleFn = createServerFn({ method: "GET" })
  .validator((d: { handle: string }) => ({ handle: String(d.handle) }))
  .handler(async ({ data }) => {
    const s = await sessaoOuNull();
    const { handleDisponivel, normalizaHandle } = await import("./marketplace.server");
    const h = normalizaHandle(data.handle);
    return { handle: h, disponivel: await handleDisponivel(h, s?.id) };
  });

export const criarEmpresaFn = createServerFn({ method: "POST" })
  .validator((d: any) => d)
  .handler(async ({ data }) => {
    const s = await sessaoOuNull();
    if (!s) return { needLogin: true as const };
    const { criarEmpresa } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await criarEmpresa(s.id, data)) };
  });

export const atualizarEmpresaFn = createServerFn({ method: "POST" })
  .validator((d: any) => d)
  .handler(async ({ data }) => {
    const s = await sessaoOuNull();
    if (!s) return { needLogin: true as const };
    const { atualizarEmpresa } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await atualizarEmpresa(s.id, data)) };
  });

export const meusAnunciosFn = createServerFn({ method: "GET" }).handler(async () => {
  const s = await sessaoOuNull();
  if (!s) return { logado: false as const };
  const { meusAnuncios } = await import("./marketplace.server");
  return { logado: true as const, ...(await meusAnuncios(s.id)) };
});

export const salvarAnuncioFn = createServerFn({ method: "POST" })
  .validator((d: any) => d)
  .handler(async ({ data }) => {
    const s = await sessaoOuNull();
    if (!s) return { needLogin: true as const };
    const { salvarAnuncio } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await salvarAnuncio(s.id, data)) };
  });

export const getAnuncioEditarFn = createServerFn({ method: "GET" })
  .validator((d: { id: number }) => ({ id: Number(d.id) }))
  .handler(async ({ data }) => {
    const s = await sessaoOuNull();
    if (!s) return null;
    const { getAnuncioParaEditar } = await import("./marketplace.server");
    return getAnuncioParaEditar(s.id, data.id);
  });

export const mudarStatusFn = createServerFn({ method: "POST" })
  .validator((d: { id: number; status: string }) => ({
    id: Number(d.id),
    status: String(d.status),
  }))
  .handler(async ({ data }) => {
    const s = await sessaoOuNull();
    if (!s) return { needLogin: true as const };
    const { mudarStatusAnuncio } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await mudarStatusAnuncio(s.id, data.id, data.status)) };
  });

export const deletarAnuncioFn = createServerFn({ method: "POST" })
  .validator((d: { id: number }) => ({ id: Number(d.id) }))
  .handler(async ({ data }) => {
    const s = await sessaoOuNull();
    if (!s) return { needLogin: true as const };
    const { deletarAnuncio } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await deletarAnuncio(s.id, data.id)) };
  });

export const renovarFn = createServerFn({ method: "POST" })
  .validator((d: { id: number }) => ({ id: Number(d.id) }))
  .handler(async ({ data }) => {
    const s = await sessaoOuNull();
    if (!s) return { needLogin: true as const };
    const { renovarAnuncio } = await import("./marketplace.server");
    return { needLogin: false as const, ...(await renovarAnuncio(s.id, data.id)) };
  });

export const estatisticasFn = createServerFn({ method: "GET" }).handler(async () => {
  const s = await sessaoOuNull();
  if (!s) return { dias: [] as Array<{ dia: string; views: number; whatsapp: number }> };
  const { estatisticasVendedor } = await import("./marketplace.server");
  return estatisticasVendedor(s.id);
});

// Envia uma foto de máquina (precisa estar logado). Retorna o path salvo.
export async function uploadFotoMaquina(file: File): Promise<string> {
  const { prepararImagem } = await import("./imagem-cliente");
  const fd = new FormData();
  fd.append("file", await prepararImagem(file));
  const res = await fetch("/api/marketplace/foto/upload", { method: "POST", body: fd });
  if (!res.ok)
    throw new Error((await res.json().catch(() => null))?.error || "Falla al subir la foto");
  return (await res.json()).path as string;
}

export const registrarLeadFn = createServerFn({ method: "POST" })
  .validator((d: { id: number; tipo: "whatsapp" | "view" }) => ({
    id: Number(d.id),
    tipo: d.tipo === "whatsapp" ? "whatsapp" : ("view" as "whatsapp" | "view"),
  }))
  .handler(async ({ data }) => {
    const { registrarLead } = await import("./marketplace.server");
    await registrarLead(data.id, data.tipo);
    return { ok: true };
  });

// ===== ADMIN (moderação) — todas exigem sessão ADMIN =====

async function exigirAdmin() {
  const { assertAdmin } = await import("./auth.server");
  return assertAdmin();
}

export const admStatsMktFn = createServerFn({ method: "GET" }).handler(async () => {
  await exigirAdmin();
  const { statsMarketplace } = await import("./marketplace-admin.server");
  return statsMarketplace();
});

export const admCrescimentoFn = createServerFn({ method: "GET" })
  .validator((d: { gran?: string } = {}) => ({
    gran: (["dia", "semana", "mes"].includes(String(d.gran)) ? d.gran : "dia") as
      "dia" | "semana" | "mes",
  }))
  .handler(async ({ data }) => {
    await exigirAdmin();
    const { crescimentoMarketplace } = await import("./marketplace-admin.server");
    return crescimentoMarketplace(data.gran);
  });

export const admListarAnunciosFn = createServerFn({ method: "GET" })
  .validator((d: { status?: string | null; q?: string | null } = {}) => ({
    status: d.status ?? null,
    q: d.q ?? null,
  }))
  .handler(async ({ data }) => {
    await exigirAdmin();
    const { listarAnunciosAdmin } = await import("./marketplace-admin.server");
    return listarAnunciosAdmin(data);
  });

export const admModerarAnuncioFn = createServerFn({ method: "POST" })
  .validator((d: { id: number; acao: string; motivo?: string }) => ({
    id: Number(d.id),
    acao: String(d.acao),
    motivo: d.motivo ? String(d.motivo) : undefined,
  }))
  .handler(async ({ data }) => {
    await exigirAdmin();
    const { moderarAnuncio } = await import("./marketplace-admin.server");
    return moderarAnuncio(data.id, data.acao, data.motivo);
  });

export const admListarEmpresasFn = createServerFn({ method: "GET" })
  .validator((d: { q?: string | null; estado?: string | null } = {}) => ({
    q: d.q ?? null,
    estado: d.estado ?? null,
  }))
  .handler(async ({ data }) => {
    await exigirAdmin();
    const { listarEmpresasAdmin } = await import("./marketplace-admin.server");
    return listarEmpresasAdmin(data);
  });

export const admModerarEmpresaFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      id: number;
      verificada?: boolean;
      ativa?: boolean;
      plano?: string;
      limite_anuncios?: number;
    }) => ({
      id: Number(d.id),
      verificada: d.verificada,
      ativa: d.ativa,
      plano: d.plano,
      limite_anuncios: d.limite_anuncios != null ? Number(d.limite_anuncios) : undefined,
    }),
  )
  .handler(async ({ data }) => {
    await exigirAdmin();
    const { id, ...patch } = data;
    const { moderarEmpresa } = await import("./marketplace-admin.server");
    return moderarEmpresa(id, patch);
  });
