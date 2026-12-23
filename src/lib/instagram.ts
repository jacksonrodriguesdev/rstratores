import { createServerFn } from "@tanstack/react-start";
import type { Midia, TipoPost } from "./instagram.server";

// Admin → Instagram: conexão, publicações (agora ou agendadas) e métricas.
const admin = async () => {
  const { assertAdmin } = await import("./auth.server");
  const s = await assertAdmin();
  const { garantirTabelaInstagram } = await import("./instagram.server");
  await garantirTabelaInstagram();
  return s;
};
const origem = async () => {
  const { getRequest } = await import("@tanstack/start-server-core");
  const { origemPublica } = await import("./google-oauth.server");
  return origemPublica(getRequest());
};

export type PostInstagram = {
  id: number;
  tipo: TipoPost;
  legenda: string;
  comentario: string;
  midias: Midia[];
  status: string;
  agendado_para: string | null;
  publicado_em: string | null;
  permalink: string | null;
  erro: string | null;
  metricas: Record<string, number> | null;
  metricas_em: string | null;
  facebook: boolean;
  fb_post_id: string | null;
};
export type PostForm = {
  id?: number;
  tipo: TipoPost;
  legenda: string;
  comentario: string;
  midias: Midia[];
  facebook?: boolean;
};

const paraPost = (r: any): PostInstagram => ({
  id: r.id,
  tipo: r.tipo,
  legenda: r.legenda ?? "",
  comentario: r.comentario ?? "",
  midias: JSON.parse(r.midias || "[]"),
  status: r.status,
  agendado_para: r.agendado_para?.toISOString() ?? null,
  publicado_em: r.publicado_em?.toISOString() ?? null,
  permalink: r.permalink,
  erro: r.erro,
  metricas: r.metricas ? JSON.parse(r.metricas) : null,
  metricas_em: r.metricas_em?.toISOString() ?? null,
  facebook: !!r.facebook,
  fb_post_id: r.fb_post_id ?? null,
});

export const statusInstagramFn = createServerFn({ method: "GET" }).handler(async () => {
  await admin();
  const { statusInstagram, callbackInstagram } = await import("./instagram.server");
  return { ...(await statusInstagram()), callback: callbackInstagram(await origem()) };
});

export const listarPostsFn = createServerFn({ method: "GET" }).handler(async () => {
  await admin();
  const { prisma } = await import("./prisma");
  const rows = await prisma.instagram_posts.findMany({ orderBy: { id: "desc" }, take: 1000 });
  return rows.map(paraPost);
});

const limpar = (d: PostForm) => {
  const tipos: TipoPost[] = ["FEED", "CARROSSEL", "STORY", "REELS"];
  return {
    tipo: tipos.includes(d.tipo) ? d.tipo : "FEED",
    legenda: String(d.legenda ?? "").slice(0, 2200),
    comentario: String(d.comentario ?? "").slice(0, 2200),
    midias: (Array.isArray(d.midias) ? d.midias : [])
      .filter((m) => m && typeof m.path === "string" && /^instagram\/[\w.-]+$/.test(m.path))
      .map((m) => ({
        path: m.path,
        tipo: m.tipo === "VIDEO" ? ("VIDEO" as const) : ("IMAGE" as const),
      }))
      .slice(0, 10),
    facebook: !!d.facebook,
  };
};

// Salva (rascunho) e, se pedido, agenda ou publica na hora
export const salvarPostFn = createServerFn({ method: "POST" })
  .validator(
    (d: PostForm & { acao: "rascunho" | "agendar" | "publicar"; quando?: string | null }) => d,
  )
  .handler(async ({ data }) => {
    await admin();
    const { prisma } = await import("./prisma");
    const { validarPost, publicarPost } = await import("./instagram.server");
    const p = limpar(data);
    if (data.acao !== "rascunho") validarPost(p.tipo, p.midias, p.legenda);
    let agendado_para: Date | null = null;
    if (data.acao === "agendar") {
      agendado_para = data.quando ? new Date(data.quando) : null;
      if (
        !agendado_para ||
        !Number.isFinite(agendado_para.getTime()) ||
        agendado_para.getTime() < Date.now() + 60_000
      )
        throw new Error("Escolha uma data e hora no futuro.");
    }
    if (data.id) {
      const atual = await prisma.instagram_posts.findUnique({ where: { id: Number(data.id) } });
      if (!atual) throw new Error("Publicação não encontrada");
      if (atual.status === "PUBLICADO" || atual.status === "PUBLICANDO")
        throw new Error("Essa publicação já saiu: crie outra.");
    }
    const campos = {
      facebook: !!p.facebook,
      tipo: p.tipo,
      legenda: p.legenda || null,
      comentario: p.comentario || null,
      midias: JSON.stringify(p.midias),
      status: data.acao === "agendar" ? "AGENDADO" : "RASCUNHO",
      agendado_para,
      erro: null,
    };
    const r = data.id
      ? await prisma.instagram_posts.update({ where: { id: Number(data.id) }, data: campos })
      : await prisma.instagram_posts.create({ data: campos });
    if (data.acao === "publicar") await publicarPost(r.id, await origem());
    return paraPost(await prisma.instagram_posts.findUnique({ where: { id: r.id } }));
  });

// Tentar de novo uma publicação que deu erro (ou publicar um agendado agora)
export const publicarAgoraFn = createServerFn({ method: "POST" })
  .validator((d: { id: number }) => ({ id: Number(d?.id) || 0 }))
  .handler(async ({ data }) => {
    await admin();
    const { prisma } = await import("./prisma");
    const { publicarPost } = await import("./instagram.server");
    await prisma.instagram_posts.updateMany({
      where: { id: data.id, status: { in: ["ERRO", "AGENDADO", "RASCUNHO"] } },
      data: { status: "RASCUNHO" },
    });
    await publicarPost(data.id, await origem());
    return { ok: true };
  });

export const cancelarAgendamentoFn = createServerFn({ method: "POST" })
  .validator((d: { id: number }) => ({ id: Number(d?.id) || 0 }))
  .handler(async ({ data }) => {
    await admin();
    const { prisma } = await import("./prisma");
    await prisma.instagram_posts.updateMany({
      where: { id: data.id, status: "AGENDADO" },
      data: { status: "RASCUNHO", agendado_para: null },
    });
    return { ok: true };
  });

// Apaga do painel (o que já foi publicado continua no Instagram)
export const apagarPostFn = createServerFn({ method: "POST" })
  .validator((d: { id: number }) => ({ id: Number(d?.id) || 0 }))
  .handler(async ({ data }) => {
    await admin();
    const { prisma } = await import("./prisma");
    await prisma.instagram_posts.deleteMany({
      where: { id: data.id, status: { not: "PUBLICANDO" } },
    });
    return { ok: true };
  });

export const atualizarMetricasFn = createServerFn({ method: "POST" }).handler(async () => {
  await admin();
  const { atualizarMetricas } = await import("./instagram.server");
  return { atualizados: await atualizarMetricas(true) };
});

export const desconectarInstagramFn = createServerFn({ method: "POST" }).handler(async () => {
  await admin();
  const { desconectar } = await import("./instagram.server");
  await desconectar();
  return { ok: true };
});

// ---------------------------------------------------------------- Facebook e desempenho
export const statusFacebookFn = createServerFn({ method: "GET" }).handler(async () => {
  await admin();
  const { statusFacebook, callbackFacebook } = await import("./facebook.server");
  return { ...(await statusFacebook()), callback: callbackFacebook(await origem()) };
});

export const escolherFacebookFn = createServerFn({ method: "POST" })
  .validator((d: { pagina?: string | null; conta?: string | null }) => d)
  .handler(async ({ data }) => {
    await admin();
    const { escolherFacebook } = await import("./facebook.server");
    await escolherFacebook(data);
    return { ok: true };
  });

export const desconectarFacebookFn = createServerFn({ method: "POST" }).handler(async () => {
  await admin();
  const { desconectarFacebook } = await import("./facebook.server");
  await desconectarFacebook();
  return { ok: true };
});

// Números das duas redes (cada uma pode falhar sozinha sem derrubar a outra)
export const desempenhoRedesFn = createServerFn({ method: "GET" })
  .validator((d: { dias?: number }) => ({ dias: Math.min(30, Math.max(7, Number(d?.dias) || 28)) }))
  .handler(async ({ data }) => {
    await admin();
    const ig = await import("./instagram.server");
    const fb = await import("./facebook.server");
    const [instagram, facebook] = await Promise.all([
      ig.desempenhoInstagram(data.dias).then(
        (v) => ({ ok: true as const, ...v }),
        (e) => ({ ok: false as const, erro: String(e?.message ?? e) }),
      ),
      fb.statusFacebook().then((s) =>
        s.pagina
          ? fb.desempenhoPagina(data.dias).then(
              (v) => ({ ok: true as const, ...v }),
              (e) => ({ ok: false as const, erro: String(e?.message ?? e) }),
            )
          : { ok: false as const, erro: "Conecte o Facebook e escolha a página." },
      ),
    ]);
    return { dias: data.dias, instagram, facebook };
  });

// ---------------------------------------------------------------- verificação (Importar campanha)
// Confere TODAS as publicações: quantas por situação e quais têm a imagem faltando na pasta de
// uploads (ex.: UPLOADS_DIR apagado no hPanel). Publicadas nunca entram na limpeza.
async function semArquivo(midias: string) {
  const fs = await import("fs");
  const { caminhoUpload } = await import("./uploads.server");
  try {
    const lista = JSON.parse(midias || "[]") as Array<{ path: string }>;
    if (!lista.length) return true;
    return lista.some((m) => {
      try {
        return !fs.existsSync(caminhoUpload(m.path));
      } catch {
        return true;
      }
    });
  } catch {
    return true;
  }
}
export const verificarPostsFn = createServerFn({ method: "GET" }).handler(async () => {
  await admin();
  const { prisma } = await import("./prisma");
  const { pastaUploads } = await import("./uploads.server");
  const fs = await import("fs");
  const rows = await prisma.instagram_posts.findMany({
    select: { id: true, status: true, tipo: true, midias: true, agendado_para: true },
  });
  const porStatus: Record<string, number> = {};
  const faltando: Record<string, number> = {};
  let atrasados = 0;
  for (const r of rows) {
    porStatus[r.status] = (porStatus[r.status] ?? 0) + 1;
    if (r.status !== "PUBLICADO" && (await semArquivo(r.midias)))
      faltando[r.status] = (faltando[r.status] ?? 0) + 1;
    if (r.status === "AGENDADO" && r.agendado_para && r.agendado_para < new Date()) atrasados++;
  }
  const pasta = pastaUploads();
  return {
    total: rows.length,
    porStatus,
    faltando,
    atrasados,
    uploadsDir: !!process.env.UPLOADS_DIR?.trim(),
    pastaExiste: fs.existsSync(pasta),
    pastaInstagram: fs.existsSync(`${pasta}/instagram`),
  };
});

// Apaga as não publicadas cuja imagem sumiu (AGENDADO, ERRO, RASCUNHO). Devolve quantas.
export const apagarPostsSemImagemFn = createServerFn({ method: "POST" })
  .validator((d: { status?: string[] }) => ({
    status: (Array.isArray(d?.status) ? d.status : ["AGENDADO", "ERRO"]).filter((s) =>
      ["AGENDADO", "ERRO", "RASCUNHO"].includes(s),
    ),
  }))
  .handler(async ({ data }) => {
    await admin();
    const { prisma } = await import("./prisma");
    const rows = await prisma.instagram_posts.findMany({
      where: { status: { in: data.status } },
      select: { id: true, midias: true },
    });
    const ids: number[] = [];
    for (const r of rows) if (await semArquivo(r.midias)) ids.push(r.id);
    if (ids.length)
      await prisma.instagram_posts.deleteMany({
        where: { id: { in: ids }, status: { in: data.status } },
      });
    return { apagados: ids.length };
  });

// ----------------------------------------------- limpar imagens órfãs (arquivos sem post)
// Arquivos em uploads/instagram que NENHUMA publicação usa — sobras de automações antigas
// cujos posts já foram apagados (o "apagar post" removia a linha, não o arquivo). Nunca toca
// num arquivo que algum post ainda referencia.
async function listarImagensOrfas() {
  const fsp = await import("fs/promises");
  const { prisma } = await import("./prisma");
  const { pastaUploads, caminhoUpload } = await import("./uploads.server");
  const pasta = `${pastaUploads()}/instagram`;
  let nomes: string[] = [];
  try {
    const ents = await fsp.readdir(pasta, { withFileTypes: true });
    nomes = ents.filter((e) => e.isFile()).map((e) => e.name);
  } catch {
    return { orfas: [] as string[], bytes: 0, total: 0, usados: 0 };
  }
  const rows = await prisma.instagram_posts.findMany({ select: { midias: true } });
  const usados = new Set<string>();
  for (const r of rows) {
    try {
      for (const m of JSON.parse(r.midias || "[]") as Array<{ path: string }>)
        if (m?.path) usados.add(m.path.replace(/^instagram\//, ""));
    } catch {
      /* json inválido: ignora */
    }
  }
  const orfas: string[] = [];
  let bytes = 0;
  for (const nome of nomes) {
    if (usados.has(nome)) continue;
    orfas.push(nome);
    try {
      bytes += (await fsp.stat(caminhoUpload(`instagram/${nome}`))).size;
    } catch {
      /* ignora */
    }
  }
  return { orfas, bytes, total: nomes.length, usados: usados.size };
}
const paraMb = (b: number) => Math.round((b / 1048576) * 10) / 10;

// Ensaio: conta quantos arquivos sobrariam e quanto espaço, sem apagar nada.
export const contarImagensOrfasFn = createServerFn({ method: "GET" }).handler(async () => {
  await admin();
  const r = await listarImagensOrfas();
  return { total: r.total, usados: r.usados, orfas: r.orfas.length, mb: paraMb(r.bytes) };
});

// Apaga de verdade os arquivos sem post. Devolve quantos saíram e o espaço liberado.
export const apagarImagensOrfasFn = createServerFn({ method: "POST" }).handler(async () => {
  await admin();
  const fsp = await import("fs/promises");
  const { caminhoUpload } = await import("./uploads.server");
  const r = await listarImagensOrfas();
  let apagadas = 0;
  let bytes = 0;
  for (const nome of r.orfas) {
    try {
      const alvo = caminhoUpload(`instagram/${nome}`);
      const st = await fsp.stat(alvo).catch(() => null);
      await fsp.unlink(alvo);
      apagadas++;
      if (st) bytes += st.size;
    } catch {
      /* já sumiu ou sem permissão: ignora */
    }
  }
  return { apagadas, mb: paraMb(bytes) };
});

// ------------------------------------------------- zerar o Banco de posts (posts + imagens)
// Todos os arquivos de uploads/instagram e seu tamanho total.
async function totalImagens() {
  const fsp = await import("fs/promises");
  const { pastaUploads, caminhoUpload } = await import("./uploads.server");
  const pasta = `${pastaUploads()}/instagram`;
  let nomes: string[] = [];
  try {
    const ents = await fsp.readdir(pasta, { withFileTypes: true });
    nomes = ents.filter((e) => e.isFile()).map((e) => e.name);
  } catch {
    return { nomes: [] as string[], bytes: 0 };
  }
  let bytes = 0;
  for (const nome of nomes) {
    try {
      bytes += (await fsp.stat(caminhoUpload(`instagram/${nome}`))).size;
    } catch {
      /* ignora */
    }
  }
  return { nomes, bytes };
}

// Ensaio do "zerar": quantos posts (por situação) e quantas imagens/MB existem hoje.
export const resumoBancoFn = createServerFn({ method: "GET" }).handler(async () => {
  await admin();
  const { prisma } = await import("./prisma");
  const grupos = await prisma.instagram_posts.groupBy({ by: ["status"], _count: { _all: true } });
  const porStatus: Record<string, number> = {};
  let posts = 0;
  for (const g of grupos) {
    porStatus[g.status] = g._count._all;
    posts += g._count._all;
  }
  const img = await totalImagens();
  return { posts, porStatus, imagens: img.nomes.length, mb: paraMb(img.bytes) };
});

// Zera o Banco: apaga TODOS os posts (menos os que estão publicando agora) e TODAS as imagens
// que não pertencem mais a nenhum post. O que já foi ao Instagram continua lá.
export const zerarBancoFn = createServerFn({ method: "POST" }).handler(async () => {
  await admin();
  const { prisma } = await import("./prisma");
  const fsp = await import("fs/promises");
  const { caminhoUpload } = await import("./uploads.server");
  const del = await prisma.instagram_posts.deleteMany({ where: { status: { not: "PUBLICANDO" } } });
  // Mídias ainda em uso por algum post restante (ex.: publicando agora) não são apagadas
  const restantes = await prisma.instagram_posts.findMany({ select: { midias: true } });
  const manter = new Set<string>();
  for (const r of restantes) {
    try {
      for (const m of JSON.parse(r.midias || "[]") as Array<{ path: string }>)
        if (m?.path) manter.add(m.path.replace(/^instagram\//, ""));
    } catch {
      /* ignora */
    }
  }
  const { nomes } = await totalImagens();
  let imagens = 0;
  let bytes = 0;
  for (const nome of nomes) {
    if (manter.has(nome)) continue;
    try {
      const alvo = caminhoUpload(`instagram/${nome}`);
      const st = await fsp.stat(alvo).catch(() => null);
      await fsp.unlink(alvo);
      imagens++;
      if (st) bytes += st.size;
    } catch {
      /* já sumiu ou sem permissão: ignora */
    }
  }
  return { posts: del.count, imagens, mb: paraMb(bytes) };
});
