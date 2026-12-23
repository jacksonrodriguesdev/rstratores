// Central de Anúncios: Google Ads + Meta Ads num painel só.
// - Importa campanhas e números por dia das duas plataformas (a cada 3 h; a primeira vez, 90 dias).
// - Cruza com o que o site registra: visitas, pedidos pelo WhatsApp e vendas fechadas (carrinho
//   "Ganho" ou link pago), atribuídos à campanha pela UTM da visita (utm_campaign = ID ou nome).
// - Pausar/ativar campanha e mudar o orçamento diário, com registro em ads_acao.
// Tráfego pago é só para o Uruguai: os valores totais saem em $U.
import { prisma } from "./prisma";
import * as meta from "./ads-meta.server";
import * as google from "./ads-google.server";
import { sqlHumano } from "./rastreio.server";
import type { CampanhaApi, DiaApi } from "./ads-meta.server";

export type Plataforma = "GOOGLE" | "META";

// ---------- Tabelas (produção não roda "prisma db push") ----------
const SQL = [
  `CREATE TABLE IF NOT EXISTS \`ads_campanha\` (
    \`plataforma\` VARCHAR(10) NOT NULL,
    \`id_externo\` VARCHAR(40) NOT NULL,
    \`nome\` VARCHAR(300) NOT NULL,
    \`status\` VARCHAR(20) NOT NULL,
    \`status_origem\` VARCHAR(40) NULL,
    \`orcamento_diario\` DOUBLE NULL,
    \`orcamento_ref\` VARCHAR(200) NULL,
    \`orcamento_compartilhado\` BOOLEAN NOT NULL DEFAULT false,
    \`objetivo\` VARCHAR(60) NULL,
    \`moeda\` VARCHAR(3) NOT NULL,
    \`atualizado_em\` DATETIME(3) NOT NULL,
    PRIMARY KEY (\`plataforma\`, \`id_externo\`)
  ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`ads_dia\` (
    \`plataforma\` VARCHAR(10) NOT NULL,
    \`id_externo\` VARCHAR(40) NOT NULL,
    \`dia\` VARCHAR(10) NOT NULL,
    \`gasto\` DOUBLE NOT NULL DEFAULT 0,
    \`impressoes\` INTEGER NOT NULL DEFAULT 0,
    \`cliques\` INTEGER NOT NULL DEFAULT 0,
    \`conversoes\` DOUBLE NOT NULL DEFAULT 0,
    \`valor_conv\` DOUBLE NOT NULL DEFAULT 0,
    \`leads\` DOUBLE NOT NULL DEFAULT 0,
    INDEX \`ads_dia_dia_idx\`(\`dia\`),
    PRIMARY KEY (\`plataforma\`, \`id_externo\`, \`dia\`)
  ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`ads_acao\` (
    \`id\` INTEGER NOT NULL AUTO_INCREMENT,
    \`plataforma\` VARCHAR(10) NOT NULL,
    \`id_externo\` VARCHAR(40) NOT NULL,
    \`nome\` VARCHAR(300) NOT NULL,
    \`acao\` VARCHAR(20) NOT NULL,
    \`de\` VARCHAR(60) NULL,
    \`para\` VARCHAR(60) NULL,
    \`admin_id\` INTEGER NULL,
    \`ok\` BOOLEAN NOT NULL DEFAULT false,
    \`erro\` TEXT NULL,
    \`created_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX \`ads_acao_created_at_idx\`(\`created_at\`),
    PRIMARY KEY (\`id\`)
  ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
];
let tabelas: Promise<void> | null = null;
export function garantirTabelasAds() {
  tabelas ??= (async () => {
    for (const s of SQL) await prisma.$executeRawUnsafe(s);
  })().catch((e) => {
    tabelas = null;
    throw e;
  });
  return tabelas;
}

// ---------- Estado de cada plataforma (configuracoes ads_*) ----------
async function lerEstado() {
  const rows = await prisma.configuracoes.findMany({ where: { chave: { startsWith: "ads_" } } });
  return Object.fromEntries(rows.map((r) => [r.chave, r.valor])) as Record<string, string>;
}
async function gravar(v: Record<string, string | null>) {
  for (const [chave, valor] of Object.entries(v)) {
    if (valor)
      await prisma.configuracoes.upsert({
        where: { chave },
        create: { chave, valor },
        update: { valor },
      });
    else await prisma.configuracoes.deleteMany({ where: { chave } });
  }
}

export async function estadoAds() {
  const e = await lerEstado();
  const conta = (p: string) => {
    try {
      return JSON.parse(e[`ads_conta_${p}`] || "null") as { nome: string; moeda: string } | null;
    } catch {
      return null;
    }
  };
  const g = await google.estadoGoogleAds();
  const metaPronto = await meta.metaConfigurado();
  return {
    google: {
      ...g,
      conta: conta("google"),
      ultimaSync: e.ads_sync_google || null,
      // Só mostra erro de sync quando a conta está configurada; senão aparece só o "Falta configurar"
      // (evita exibir erro antigo que sobrou, ex.: o app reiniciando num deploy).
      erro: g.pronto ? e.ads_erro_google || null : null,
    },
    meta: {
      pronto: metaPronto,
      conta: conta("meta"),
      ultimaSync: e.ads_sync_meta || null,
      erro: metaPronto ? e.ads_erro_meta || null : null,
    },
  };
}

// ---------- Câmbio para $U ----------
const memoTaxa = new Map<string, { v: number; em: number }>();
export async function taxaUYU(moeda: string): Promise<number | null> {
  const m = moeda.toUpperCase();
  if (m === "UYU") return 1;
  const c = memoTaxa.get(m);
  if (c && Date.now() - c.em < 3600_000) return c.v;
  let v: number | null = null;
  if (m === "BRL") {
    const { configPrecos } = await import("./precos.server");
    v = (await configPrecos().catch(() => null))?.cotacao ?? null;
  } else {
    const par = `${m}_UYU`;
    const ultima = await prisma.cotacoes.findFirst({
      where: { par },
      orderBy: { created_at: "desc" },
    });
    if (ultima && Date.now() - ultima.created_at.getTime() < 12 * 3600_000) v = ultima.valor;
    else {
      try {
        const r = await fetch(`https://open.er-api.com/v6/latest/${m}`, {
          signal: AbortSignal.timeout(8000),
        });
        const j: any = await r.json();
        const x = Number(j?.rates?.UYU);
        if (x > 0) {
          v = x;
          await prisma.cotacoes.create({ data: { par, valor: x, fonte: "open.er-api.com" } });
        }
      } catch {
        v = ultima?.valor ?? null;
      }
    }
  }
  if (v) memoTaxa.set(m, { v, em: Date.now() });
  return v;
}

// ---------- Importação ----------
const diaIso = (d: Date) => d.toISOString().slice(0, 10);
const API: Record<
  Plataforma,
  {
    pronto: () => Promise<boolean>;
    conta: () => Promise<{ nome: string; moeda: string }>;
    campanhas: () => Promise<CampanhaApi[]>;
    dias: (ini: string, fim: string) => Promise<DiaApi[]>;
  }
> = {
  META: {
    pronto: meta.metaConfigurado,
    conta: meta.contaMeta,
    campanhas: meta.campanhasMeta,
    dias: meta.diasMeta,
  },
  GOOGLE: {
    pronto: async () => (await google.estadoGoogleAds()).pronto,
    conta: google.contaGoogle,
    campanhas: google.campanhasGoogle,
    dias: google.diasGoogle,
  },
};

async function gravarCampanhas(p: Plataforma, lista: CampanhaApi[], moeda: string) {
  for (const c of lista)
    await prisma.ads_campanha.upsert({
      where: { plataforma_id_externo: { plataforma: p, id_externo: c.id } },
      create: {
        plataforma: p,
        id_externo: c.id,
        nome: c.nome.slice(0, 300),
        status: c.status,
        status_origem: c.statusOrigem.slice(0, 40),
        orcamento_diario: c.orcamentoDiario,
        orcamento_ref: c.orcamentoRef,
        orcamento_compartilhado: c.compartilhado,
        objetivo: c.objetivo,
        moeda,
      },
      update: {
        nome: c.nome.slice(0, 300),
        status: c.status,
        status_origem: c.statusOrigem.slice(0, 40),
        orcamento_diario: c.orcamentoDiario,
        orcamento_ref: c.orcamentoRef,
        orcamento_compartilhado: c.compartilhado,
        objetivo: c.objetivo,
        moeda,
      },
    });
  // Campanha que sumiu da lista foi removida na plataforma
  await prisma.ads_campanha.updateMany({
    where: {
      plataforma: p,
      id_externo: { notIn: lista.map((c) => c.id) },
      status: { not: "REMOVIDA" },
    },
    data: { status: "REMOVIDA" },
  });
}

export type ResultadoSync = {
  campanhas?: number;
  linhas?: number;
  pulado?: boolean;
  erro?: string;
};
const rodando = new Map<Plataforma, Promise<ResultadoSync>>();
export function sincronizarPlataforma(p: Plataforma, dias?: number): Promise<ResultadoSync> {
  if (rodando.has(p)) return rodando.get(p)!;
  const chave = p.toLowerCase();
  const tarefa = (async (): Promise<ResultadoSync> => {
    await garantirTabelasAds();
    if (!(await API[p].pronto())) {
      // Plataforma não configurada: limpa erro antigo que tenha sobrado (ex.: restart no deploy)
      await gravar({ [`ads_erro_${chave}`]: null }).catch(() => {});
      return { pulado: true };
    }
    const conta = await API[p].conta();
    const campanhas = await API[p].campanhas();
    await gravarCampanhas(p, campanhas, conta.moeda);
    const temHistorico = (await prisma.ads_dia.count({ where: { plataforma: p } })) > 0;
    const n = dias ?? (temHistorico ? 7 : 90); // as plataformas revisam conversões dos últimos dias
    const fim = diaIso(new Date());
    const ini = diaIso(new Date(Date.now() - n * 86400000));
    const linhas = await API[p].dias(ini, fim);
    await prisma.$transaction(async (tx) => {
      await tx.ads_dia.deleteMany({ where: { plataforma: p, dia: { gte: ini, lte: fim } } });
      if (linhas.length)
        await tx.ads_dia.createMany({
          data: linhas.map((l) => ({
            plataforma: p,
            id_externo: l.id,
            dia: l.dia,
            gasto: l.gasto,
            impressoes: l.impressoes,
            cliques: l.cliques,
            conversoes: l.conversoes,
            valor_conv: l.valorConv,
            leads: l.leads,
          })),
          skipDuplicates: true,
        });
    });
    await gravar({
      [`ads_sync_${chave}`]: new Date().toISOString(),
      [`ads_erro_${chave}`]: null,
      [`ads_conta_${chave}`]: JSON.stringify(conta),
    });
    return { campanhas: campanhas.length, linhas: linhas.length };
  })()
    .catch(async (e) => {
      await gravar({ [`ads_erro_${chave}`]: String(e?.message ?? e).slice(0, 500) }).catch(
        () => {},
      );
      throw e;
    })
    .finally(() => rodando.delete(p));
  rodando.set(p, tarefa);
  return tarefa;
}

export async function sincronizarAds() {
  const r: Record<string, ResultadoSync> = {};
  for (const p of ["META", "GOOGLE"] as Plataforma[])
    r[p] = await sincronizarPlataforma(p).catch((e) => ({ erro: String(e?.message ?? e) }));
  return r;
}

// Agendador: a cada 3 h
export async function sincronizarAdsSeVencido() {
  const e = await lerEstado();
  for (const p of ["META", "GOOGLE"] as Plataforma[]) {
    const ultima = e[`ads_sync_${p.toLowerCase()}`];
    if (ultima && Date.now() - new Date(ultima).getTime() < 3 * 3600_000) continue;
    await sincronizarPlataforma(p).catch((err) => console.error(`ads ${p}:`, err?.message ?? err));
  }
}

// ---------- Ações (pausar / ativar / orçamento) ----------
async function registrar(d: {
  plataforma: Plataforma;
  id: string;
  nome: string;
  acao: string;
  de?: string | null;
  para?: string | null;
  adminId: number;
  ok: boolean;
  erro?: string | null;
}) {
  await prisma.ads_acao.create({
    data: {
      plataforma: d.plataforma,
      id_externo: d.id,
      nome: d.nome.slice(0, 300),
      acao: d.acao,
      de: d.de?.slice(0, 60) ?? null,
      para: d.para?.slice(0, 60) ?? null,
      admin_id: d.adminId,
      ok: d.ok,
      erro: d.erro?.slice(0, 2000) ?? null,
    },
  });
}

async function campanha(p: Plataforma, id: string) {
  await garantirTabelasAds();
  const c = await prisma.ads_campanha.findUnique({
    where: { plataforma_id_externo: { plataforma: p, id_externo: id } },
  });
  if (!c) throw new Error("Campanha não encontrada. Atualize os dados.");
  return c;
}

export async function alterarStatus(p: Plataforma, id: string, ativa: boolean, adminId: number) {
  const c = await campanha(p, id);
  if (c.status === "REMOVIDA") throw new Error("Campanha removida não pode ser ativada.");
  const de = c.status;
  const para = ativa ? "ATIVA" : "PAUSADA";
  try {
    if (p === "META") await meta.statusMeta(id, ativa);
    else await google.statusGoogle(id, ativa);
    await prisma.ads_campanha.update({
      where: { plataforma_id_externo: { plataforma: p, id_externo: id } },
      data: {
        status: para,
        status_origem: ativa ? (p === "META" ? "ACTIVE" : "ENABLED") : "PAUSED",
      },
    });
    await registrar({
      plataforma: p,
      id,
      nome: c.nome,
      acao: ativa ? "ATIVAR" : "PAUSAR",
      de,
      para,
      adminId,
      ok: true,
    });
  } catch (e: any) {
    await registrar({
      plataforma: p,
      id,
      nome: c.nome,
      acao: ativa ? "ATIVAR" : "PAUSAR",
      de,
      para,
      adminId,
      ok: false,
      erro: String(e?.message ?? e),
    });
    throw e;
  }
}

export async function alterarOrcamento(
  p: Plataforma,
  id: string,
  valor: number,
  adminId: number,
  confirmarAlto = false,
) {
  const c = await campanha(p, id);
  if (!(valor > 0) || valor > 1e9) throw new Error("Orçamento inválido.");
  if (c.orcamento_diario == null)
    throw new Error(
      p === "META"
        ? "Esta campanha usa orçamento nos conjuntos de anúncios (ou vitalício): mude no Gerenciador de Anúncios."
        : "Esta campanha não tem orçamento diário editável.",
    );
  if (p === "GOOGLE" && !c.orcamento_ref)
    throw new Error("Orçamento sem referência. Atualize os dados.");
  // Freio de segurança: mais de 3× (ou menos de 1/3) do atual pede confirmação dupla
  const fator = valor / c.orcamento_diario;
  if (!confirmarAlto && (fator > 3 || fator < 1 / 3))
    throw new Error(
      `CONFIRMAR: o novo orçamento é ${fator > 1 ? `${fator.toFixed(1)}× maior` : "menos de 1/3"} que o atual.`,
    );
  const de = `${c.orcamento_diario} ${c.moeda}`;
  const para = `${valor} ${c.moeda}`;
  try {
    if (p === "META") await meta.orcamentoMeta(id, valor);
    else await google.orcamentoGoogle(c.orcamento_ref!, valor);
    // Orçamento compartilhado (Google): todas as campanhas que o usam mudam juntas
    await prisma.ads_campanha.updateMany({
      where:
        p === "GOOGLE"
          ? { plataforma: p, orcamento_ref: c.orcamento_ref }
          : { plataforma: p, id_externo: id },
      data: { orcamento_diario: valor },
    });
    await registrar({
      plataforma: p,
      id,
      nome: c.nome,
      acao: "ORCAMENTO",
      de,
      para,
      adminId,
      ok: true,
    });
  } catch (e: any) {
    await registrar({
      plataforma: p,
      id,
      nome: c.nome,
      acao: "ORCAMENTO",
      de,
      para,
      adminId,
      ok: false,
      erro: String(e?.message ?? e),
    });
    throw e;
  }
}

// ---------- Detalhe da campanha (grupos, anúncios, palavras-chave, termos) ----------
function periodoDias(dias: number) {
  const fim = new Date();
  const ini = new Date(fim.getTime() - (dias - 1) * 86400000);
  return { ini: diaIso(ini), fim: diaIso(fim) };
}

export async function detalheCampanha(p: Plataforma, id: string, dias: number) {
  const c = await campanha(p, id);
  const { ini, fim } = periodoDias(dias);
  const d = p === "GOOGLE" ? await google.detalheCampanhaGoogle(id, ini, fim) : null;
  return {
    plataforma: p,
    id,
    nome: c.nome,
    moeda: c.moeda,
    status: c.status,
    objetivo: c.objetivo,
    orcamentoDiario: c.orcamento_diario,
    suportado: p === "GOOGLE",
    grupos: d?.grupos ?? [],
    anuncios: d?.anuncios ?? [],
    keywords: d?.keywords ?? [],
    termos: d?.termos ?? [],
    negativas: d?.negativas ?? [],
  };
}

// ---------- Dashboard: recortes por dispositivo, horário, dia e local ----------
type RecorteAds = {
  chave: string;
  rotulo: string;
  impressoes: number;
  cliques: number;
  custo: number;
  conversoes: number;
};
export type Fatia = {
  chave: string;
  rotulo: string;
  impressoes: number;
  cliques: number;
  conversoes: number;
  gastoUYU: number | null;
};

export async function dashboardAds(dias: number) {
  await garantirTabelasAds();
  const { ini, fim } = periodoDias(dias);
  const temG = (await google.estadoGoogleAds()).pronto;
  const temM = await meta.metaConfigurado();
  const [g, m] = await Promise.all([
    temG
      ? google.dashboardGoogle(ini, fim).catch((e) => ({ erro: String(e?.message ?? e) }))
      : null,
    temM ? meta.dashboardMeta(ini, fim).catch((e) => ({ erro: String(e?.message ?? e) })) : null,
  ]);
  const gOk = g && !("erro" in g) ? g : null;
  const mOk = m && !("erro" in m) ? m : null;
  const taxaG = gOk ? await taxaUYU(gOk.moeda).catch(() => null) : null;
  const taxaM = mOk ? await taxaUYU(mOk.moeda).catch(() => null) : null;

  const merge = (gl?: RecorteAds[], ml?: RecorteAds[]): Fatia[] => {
    const map = new Map<string, Fatia>();
    const push = (itens: RecorteAds[] | undefined, taxa: number | null) => {
      for (const it of itens ?? []) {
        const cur = map.get(it.chave) ?? {
          chave: it.chave,
          rotulo: it.rotulo,
          impressoes: 0,
          cliques: 0,
          conversoes: 0,
          gastoUYU: 0 as number | null,
        };
        cur.impressoes += it.impressoes;
        cur.cliques += it.cliques;
        cur.conversoes += it.conversoes;
        cur.gastoUYU = cur.gastoUYU == null || taxa == null ? null : cur.gastoUYU + it.custo * taxa;
        map.set(it.chave, cur);
      }
    };
    push(gl, taxaG);
    push(ml, taxaM);
    return [...map.values()];
  };
  const porNum = (a: Fatia, b: Fatia) => Number(a.chave) - Number(b.chave);
  const porGasto = (a: Fatia, b: Fatia) => (b.gastoUYU ?? 0) - (a.gastoUYU ?? 0);

  return {
    periodo: { ini, fim },
    fontes: { google: !!gOk, meta: !!mOk },
    erro:
      [g && "erro" in g ? `Google: ${g.erro}` : "", m && "erro" in m ? `Meta: ${m.erro}` : ""]
        .filter(Boolean)
        .join(" · ") || null,
    dispositivos: merge(gOk?.dispositivos, mOk?.dispositivos).sort(porGasto),
    horas: merge(gOk?.horas, mOk?.horas).sort(porNum),
    diasSemana: merge(gOk?.diasSemana).sort(porNum),
    locais: merge(gOk?.locais, mOk?.locais).sort(porGasto).slice(0, 15),
  };
}

export type TipoItem = "GRUPO" | "ANUNCIO" | "KEYWORD";

export async function alterarStatusItem(
  p: Plataforma,
  tipo: TipoItem,
  grupoId: string,
  itemId: string,
  ativa: boolean,
  adminId: number,
  rotulo: string,
) {
  if (p !== "GOOGLE") throw new Error("Esta ação está disponível só para o Google Ads.");
  await garantirTabelasAds();
  const acao = ativa ? "ATIVAR" : "PAUSAR";
  try {
    if (tipo === "GRUPO") await google.statusGrupoGoogle(itemId, ativa);
    else if (tipo === "ANUNCIO") await google.statusAnuncioGoogle(grupoId, itemId, ativa);
    else await google.statusKeywordGoogle(grupoId, itemId, ativa);
    await registrar({ plataforma: p, id: itemId, nome: rotulo, acao, adminId, ok: true });
  } catch (e: any) {
    await registrar({
      plataforma: p,
      id: itemId,
      nome: rotulo,
      acao,
      adminId,
      ok: false,
      erro: String(e?.message ?? e),
    });
    throw e;
  }
}

export async function alterarLanceKeyword(
  p: Plataforma,
  grupoId: string,
  criterionId: string,
  valor: number,
  adminId: number,
  rotulo: string,
) {
  if (p !== "GOOGLE") throw new Error("Esta ação está disponível só para o Google Ads.");
  if (!(valor > 0) || valor > 1e6) throw new Error("Lance inválido.");
  await garantirTabelasAds();
  try {
    await google.lanceKeywordGoogle(grupoId, criterionId, valor);
    await registrar({
      plataforma: p,
      id: criterionId,
      nome: rotulo,
      acao: "LANCE",
      para: String(valor),
      adminId,
      ok: true,
    });
  } catch (e: any) {
    await registrar({
      plataforma: p,
      id: criterionId,
      nome: rotulo,
      acao: "LANCE",
      para: String(valor),
      adminId,
      ok: false,
      erro: String(e?.message ?? e),
    });
    throw e;
  }
}

export async function adicionarNegativa(
  p: Plataforma,
  campanhaId: string,
  texto: string,
  corresp: string,
  adminId: number,
) {
  if (p !== "GOOGLE") throw new Error("Esta ação está disponível só para o Google Ads.");
  const t = texto.trim();
  if (!t) throw new Error("Escreva a palavra negativa.");
  const c = await campanha(p, campanhaId);
  try {
    await google.negativaCampanhaGoogle(campanhaId, t, corresp);
    await registrar({
      plataforma: p,
      id: campanhaId,
      nome: `${c.nome} · negativa “${t}”`,
      acao: "NEGATIVA",
      para: corresp,
      adminId,
      ok: true,
    });
  } catch (e: any) {
    await registrar({
      plataforma: p,
      id: campanhaId,
      nome: `${c.nome} · negativa “${t}”`,
      acao: "NEGATIVA",
      para: corresp,
      adminId,
      ok: false,
      erro: String(e?.message ?? e),
    });
    throw e;
  }
}

// ---------- Criar campanha (Google, Busca) ----------
// Sugestões de palavras-chave e textos a partir do catálogo (opcionalmente focadas numa categoria)
export async function sugestoesCampanha(categoria?: string) {
  const foco = (categoria ?? "").trim();
  const [cats, marcasRows] = await Promise.all([
    prisma.categories.findMany({
      where: { linha: "AGRICOLA" },
      select: { nome: true },
      orderBy: { nome: "asc" },
      take: 200,
    }),
    prisma.products
      .groupBy({
        by: ["marca"],
        where: {
          linha: "AGRICOLA",
          marca: { not: null },
          ...(foco ? { category: { nome: foco } } : {}),
        },
        _count: { sku: true },
        orderBy: { _count: { sku: "desc" } },
        take: 12,
      })
      .catch(() => [] as Array<{ marca: string | null }>),
  ]);
  const categorias = [...new Set(cats.map((c) => c.nome.trim()).filter(Boolean))];
  const marcas = marcasRows.map((m) => (m.marca ?? "").trim()).filter(Boolean);
  const corte = (s: string, n: number) => s.slice(0, n).trim();

  const kw = new Set<string>();
  let titulos: string[];
  if (foco) {
    const f = foco.toLowerCase();
    [`repuestos ${f}`, `${f} para tractores`, `${f} uruguay`, `repuestos ${f} uruguay`].forEach(
      (k) => kw.add(k),
    );
    marcas.slice(0, 8).forEach((m) => kw.add(`${f} ${m.toLowerCase()}`));
    titulos = [
      ...new Set(
        [
          `Repuestos de ${foco}`,
          `${foco} Agrícola`,
          "Envíos a todo Uruguay",
          "Mejor Precio del Mercado",
          "Atención por WhatsApp",
          "Entrega Rápida",
          ...marcas.slice(0, 4).map((m) => `${foco} ${m}`),
        ].map((t) => corte(t, 30)),
      ),
    ].filter((t) => t.length >= 3 && t.length <= 30);
  } else {
    [
      "repuestos agrícolas",
      "repuestos para tractores",
      "repuestos para cosechadoras",
      "repuestos uruguay",
    ].forEach((k) => kw.add(k));
    marcas.slice(0, 8).forEach((m) => kw.add(`repuestos ${m.toLowerCase()}`));
    categorias.slice(0, 8).forEach((c) => kw.add(`repuestos ${c.toLowerCase()}`));
    titulos = [
      ...new Set(
        [
          "Repuestos Agrícolas",
          "Envíos a todo Uruguay",
          "Repuestos para Tractores",
          "Mejor Precio del Mercado",
          "Atención por WhatsApp",
          "Entrega Rápida",
          "Amplio Stock",
          ...marcas.slice(0, 5).map((m) => `Repuestos ${m}`),
        ].map((t) => corte(t, 30)),
      ),
    ].filter((t) => t.length >= 3 && t.length <= 30);
  }

  const descricoes = [
    `Repuestos ${foco ? `de ${foco.toLowerCase()} ` : "agrícolas "}con envío a todo Uruguay. Mejor precio.`,
    "Tractores, cosechadoras y más. Pedí tu presupuesto por WhatsApp hoy mismo.",
    "Amplio stock de repuestos. Atención rápida y envíos a todo el país.",
  ].map((d) => corte(d, 90));

  return {
    categorias,
    foco: foco || null,
    keywords: [...kw],
    titulos,
    descricoes,
    url: "https://agropartsuy.com/",
  };
}

export async function criarCampanha(p: Plataforma, d: google.NovaCampanhaGoogle, adminId: number) {
  if (p !== "GOOGLE") throw new Error("Por enquanto só dá para criar campanha no Google Ads.");
  await garantirTabelasAds();
  const nome = d.nome.trim();
  if (nome.length < 3) throw new Error("Dê um nome à campanha.");
  if (!(d.orcamentoDiario > 0)) throw new Error("Informe o orçamento diário (R$).");
  if (!/^https?:\/\//i.test(d.url)) throw new Error("A URL final precisa começar com http(s)://.");
  const palavras = d.palavras.map((s) => s.trim()).filter(Boolean);
  if (!palavras.length) throw new Error("Adicione pelo menos uma palavra-chave.");
  const titulos = d.titulos.map((s) => s.trim()).filter((s) => s && s.length <= 30);
  const descricoes = d.descricoes.map((s) => s.trim()).filter((s) => s && s.length <= 90);
  if (titulos.length < 3)
    throw new Error("O anúncio precisa de pelo menos 3 títulos (até 30 caracteres).");
  if (descricoes.length < 2)
    throw new Error("O anúncio precisa de pelo menos 2 descrições (até 90 caracteres).");

  const dados: google.NovaCampanhaGoogle = { ...d, nome, palavras, titulos, descricoes };
  try {
    const r = await google.criarCampanhaBuscaGoogle(dados);
    await registrar({
      plataforma: p,
      id: r.id || "nova",
      nome,
      acao: "CRIAR",
      para: `R$ ${d.orcamentoDiario}/dia`,
      adminId,
      ok: true,
    });
    // Importa a nova campanha para ela aparecer no painel
    void sincronizarPlataforma("GOOGLE").catch(() => {});
    return { ...r, nome };
  } catch (e: any) {
    await registrar({
      plataforma: p,
      id: "nova",
      nome,
      acao: "CRIAR",
      para: `R$ ${d.orcamentoDiario}/dia`,
      adminId,
      ok: false,
      erro: String(e?.message ?? e),
    });
    throw e;
  }
}

export async function paginasMeta() {
  return meta.paginasMeta();
}

export async function criarCampanhaMeta(d: meta.NovaCampanhaMeta, adminId: number) {
  await garantirTabelasAds();
  if (!(await meta.metaConfigurado()))
    throw new Error("Meta não está conectado. Religue o Meta em “Configurar contas”.");
  const nome = d.nome.trim();
  if (nome.length < 3) throw new Error("Dê um nome à campanha.");
  if (!(d.orcamentoDiario > 0)) throw new Error("Informe o orçamento diário.");
  if (!d.pageId) throw new Error("Escolha a Página do Facebook do anúncio.");
  if (!/^https?:\/\//i.test(d.url)) throw new Error("A URL precisa começar com http(s)://.");
  if (!d.titulo.trim() || !d.mensagem.trim())
    throw new Error("Preencha o título e a mensagem do anúncio.");
  try {
    const r = await meta.criarCampanhaTrafegoMeta({ ...d, nome });
    await registrar({
      plataforma: "META",
      id: r.id || "nova",
      nome,
      acao: "CRIAR",
      para: `R$ ${d.orcamentoDiario}/dia`,
      adminId,
      ok: true,
    });
    void sincronizarPlataforma("META").catch(() => {});
    return { ...r, nome };
  } catch (e: any) {
    await registrar({
      plataforma: "META",
      id: "nova",
      nome,
      acao: "CRIAR",
      adminId,
      ok: false,
      erro: String(e?.message ?? e),
    });
    throw e;
  }
}

// ---------- Regras automáticas (opt-in, conservadoras) ----------
export type RegrasAds = {
  negativarAtivo: boolean;
  negativarLimite: number; // R$ gastos sem conversão para negativar o termo
  negativarDias: number; // janela
  orcamentoAtivo: boolean;
  orcamentoAlvo: number; // custo por lead alvo (R$); campanha abaixo disso sobe
  orcamentoPasso: number; // % de aumento
  orcamentoTeto: number; // R$ teto do orçamento diário
};
const REGRAS_PADRAO: RegrasAds = {
  negativarAtivo: false,
  negativarLimite: 50,
  negativarDias: 30,
  orcamentoAtivo: false,
  orcamentoAlvo: 300,
  orcamentoPasso: 20,
  orcamentoTeto: 100,
};
export async function lerRegras(): Promise<RegrasAds & { ultima: string | null }> {
  const e = await lerEstado();
  let r = REGRAS_PADRAO;
  try {
    r = { ...REGRAS_PADRAO, ...JSON.parse(e.ads_regras || "{}") };
  } catch {
    /* usa o padrão */
  }
  return { ...r, ultima: e.ads_regras_ultima || null };
}
export async function salvarRegras(r: Partial<RegrasAds>) {
  const { ultima, ...atual } = await lerRegras();
  void ultima;
  const limpa = (v: unknown, def: number) => (Number.isFinite(Number(v)) ? Number(v) : def);
  const novo: RegrasAds = {
    negativarAtivo: !!r.negativarAtivo,
    negativarLimite: limpa(r.negativarLimite, atual.negativarLimite),
    negativarDias: [7, 14, 30, 90].includes(Number(r.negativarDias))
      ? Number(r.negativarDias)
      : atual.negativarDias,
    orcamentoAtivo: !!r.orcamentoAtivo,
    orcamentoAlvo: limpa(r.orcamentoAlvo, atual.orcamentoAlvo),
    orcamentoPasso: Math.min(100, Math.max(1, limpa(r.orcamentoPasso, atual.orcamentoPasso))),
    orcamentoTeto: limpa(r.orcamentoTeto, atual.orcamentoTeto),
  };
  await gravar({ ads_regras: JSON.stringify(novo) });
  return novo;
}

// Roda as regras ligadas (no máximo 1×/dia, salvo "forcar"). Só Google (temos as mutações).
export async function aplicarRegrasAds(forcar = false, adminId = 0) {
  await garantirTabelasAds();
  const r = await lerRegras();
  if (!r.negativarAtivo && !r.orcamentoAtivo)
    return { pulado: true, motivo: "nenhuma regra ligada", acoes: [] as string[] };
  if (!forcar && r.ultima && Date.now() - new Date(r.ultima).getTime() < 20 * 3600_000)
    return { pulado: true, motivo: "já rodou nas últimas 20 h", acoes: [] as string[] };
  if (!(await google.estadoGoogleAds()).pronto)
    return { pulado: true, motivo: "Google Ads não está pronto", acoes: [] as string[] };

  const acoes: string[] = [];
  const { ini, fim } = periodoDias(r.negativarDias);

  // Regra 1: negativar termos que gastaram sem converter
  if (r.negativarAtivo) {
    const ativas = await prisma.ads_campanha.findMany({
      where: { plataforma: "GOOGLE", status: "ATIVA" },
    });
    let feitas = 0;
    for (const c of ativas) {
      if (feitas >= 15) break;
      const det = await google.detalheCampanhaGoogle(c.id_externo, ini, fim).catch(() => null);
      if (!det) continue;
      const jaNeg = new Set(det.negativas.map((x) => norm(x.texto)));
      for (const t of det.termos) {
        if (feitas >= 15) break;
        const ruim =
          t.custo >= r.negativarLimite &&
          t.conversoes === 0 &&
          t.situacao !== "EXCLUDED" &&
          t.situacao !== "ADDED_EXCLUDED" &&
          t.termo &&
          !jaNeg.has(norm(t.termo));
        if (!ruim) continue;
        try {
          await google.negativaCampanhaGoogle(c.id_externo, t.termo, "Frase");
          jaNeg.add(norm(t.termo));
          feitas++;
          acoes.push(`negativou “${t.termo}” em ${c.nome}`);
          await registrar({
            plataforma: "GOOGLE",
            id: c.id_externo,
            nome: `${c.nome} · auto-negativa “${t.termo}”`,
            acao: "AUTO-NEGATIVA",
            para: `R$ ${t.custo.toFixed(2)} sem conversão`,
            adminId,
            ok: true,
          });
        } catch (e: any) {
          await registrar({
            plataforma: "GOOGLE",
            id: c.id_externo,
            nome: `${c.nome} · auto-negativa “${t.termo}”`,
            acao: "AUTO-NEGATIVA",
            adminId,
            ok: false,
            erro: String(e?.message ?? e),
          });
        }
      }
    }
  }

  // Regra 2: subir o orçamento da campanha com melhor custo por lead (em R$)
  if (r.orcamentoAtivo) {
    const rel = await relatorioAds(r.negativarDias).catch(() => null);
    if (rel) {
      const conv = (l: LinhaCampanha) => l.leadsSite + l.vendasSite + l.leadsPlataforma;
      const candidatas = rel.campanhas
        .filter(
          (l) =>
            l.plataforma === "GOOGLE" &&
            l.orcamentoEditavel &&
            l.orcamentoDiario != null &&
            l.gasto > 0 &&
            conv(l) > 0 &&
            l.gasto / conv(l) <= r.orcamentoAlvo &&
            l.orcamentoDiario < r.orcamentoTeto,
        )
        .sort((a, b) => a.gasto / conv(a) - b.gasto / conv(b));
      const alvo = candidatas[0];
      if (alvo && alvo.orcamentoDiario != null) {
        const novo = Math.min(
          r.orcamentoTeto,
          Math.round(alvo.orcamentoDiario * (1 + r.orcamentoPasso / 100) * 100) / 100,
        );
        if (novo > alvo.orcamentoDiario) {
          try {
            await alterarOrcamento("GOOGLE", alvo.id, novo, adminId);
            acoes.push(
              `subiu orçamento de ${alvo.nome} para R$ ${novo} (custo/lead R$ ${(alvo.gasto / conv(alvo)).toFixed(0)})`,
            );
          } catch (e: any) {
            acoes.push(`falha ao subir orçamento de ${alvo.nome}: ${String(e?.message ?? e)}`);
          }
        }
      }
    }
  }

  await gravar({ ads_regras_ultima: new Date().toISOString() });
  return { ok: true, acoes };
}

// ---------- Relatório ----------
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[\s_\-+]+/g, " ")
    .trim();

export type LinhaCampanha = {
  plataforma: Plataforma;
  id: string;
  nome: string;
  status: string;
  objetivo: string | null;
  moeda: string;
  orcamentoDiario: number | null;
  orcamentoEditavel: boolean;
  compartilhado: boolean;
  gasto: number; // moeda da conta
  gastoUYU: number | null;
  impressoes: number;
  cliques: number;
  leadsPlataforma: number;
  comprasPlataforma: number;
  visitasSite: number;
  leadsSite: number;
  vendasSite: number;
  receitaSite: number; // $U
};

export async function relatorioAds(dias: number) {
  await garantirTabelasAds();
  const fim = new Date();
  const ini = new Date(fim.getTime() - (dias - 1) * 86400000);
  const iniAnt = new Date(ini.getTime() - dias * 86400000);
  const d = { ini: diaIso(ini), fim: diaIso(fim), iniAnt: diaIso(iniAnt) };

  const [campanhas, numeros, anteriores] = await Promise.all([
    prisma.ads_campanha.findMany(),
    prisma.ads_dia.groupBy({
      by: ["plataforma", "id_externo"],
      where: { dia: { gte: d.ini, lte: d.fim } },
      _sum: {
        gasto: true,
        impressoes: true,
        cliques: true,
        conversoes: true,
        valor_conv: true,
        leads: true,
      },
    }),
    prisma.ads_dia.groupBy({
      by: ["plataforma", "id_externo"],
      where: { dia: { gte: d.iniAnt, lt: d.ini } },
      _sum: { gasto: true, leads: true, cliques: true },
    }),
  ]);
  const serieBruta = await prisma.ads_dia.groupBy({
    by: ["plataforma", "dia"],
    where: { dia: { gte: d.ini, lte: d.fim } },
    _sum: { gasto: true, cliques: true },
    orderBy: { dia: "asc" },
  });

  // Câmbio por moeda das contas
  const moedas = [...new Set(campanhas.map((c) => c.moeda))];
  const taxas = new Map<string, number | null>();
  for (const m of moedas) taxas.set(m, await taxaUYU(m).catch(() => null));
  const moedaDe = (p: string) => campanhas.find((c) => c.plataforma === p)?.moeda ?? "UYU";
  const emUYU = (v: number, moeda: string) => {
    const t = taxas.get(moeda);
    return t ? v * t : null;
  };

  // O que o site registrou, por utm_campaign
  const desde = new Date(`${d.ini}T00:00:00-03:00`);
  const [visitas, leads] = await Promise.all([
    prisma.$queryRawUnsafe<Array<{ utm: string; n: bigint }>>(
      `SELECT utm_campaign utm, COUNT(DISTINCT session_id) n FROM site_visits
       WHERE created_at >= ? AND utm_campaign IS NOT NULL AND utm_campaign <> '' AND ${sqlHumano()} GROUP BY utm_campaign`,
      desde,
    ),
    prisma
      .$queryRawUnsafe<Array<{ utm: string; n: bigint }>>(
        `SELECT utm_campaign utm, COUNT(*) n FROM site_eventos
       WHERE created_at >= ? AND tipo IN ('whatsapp','cotacao') AND utm_campaign IS NOT NULL AND utm_campaign <> ''
       GROUP BY utm_campaign`,
        desde,
      )
      .catch(() => []),
  ]);
  // Vendas fechadas no período: campanha da última visita paga do mesmo visitante (até 30 dias antes)
  const vendas = await prisma.$queryRawUnsafe<
    Array<{ utm: string | null; n: bigint; valor: number }>
  >(
    `SELECT (SELECT v.utm_campaign FROM site_visits v
             WHERE v.visitor_id = c.visitante_id AND v.utm_campaign IS NOT NULL AND v.utm_campaign <> ''
               AND v.created_at <= c.updated_at AND v.created_at >= c.updated_at - INTERVAL 30 DAY
             ORDER BY v.id DESC LIMIT 1) utm,
            COUNT(*) n, SUM(c.valor_fechado) valor
     FROM carrinhos c
     WHERE c.etapa = 'GANHO' AND c.valor_fechado > 0 AND c.updated_at >= ?
     GROUP BY utm`,
    desde,
  );

  const porUtm = new Map<
    string,
    { visitas: number; leads: number; vendas: number; receita: number }
  >();
  const add = (utm: string | null, k: "visitas" | "leads" | "vendas" | "receita", v: number) => {
    if (!utm) return;
    const key = norm(utm);
    const g = porUtm.get(key) ?? { visitas: 0, leads: 0, vendas: 0, receita: 0 };
    g[k] += v;
    porUtm.set(key, g);
  };
  visitas.forEach((x) => add(x.utm, "visitas", Number(x.n)));
  leads.forEach((x) => add(x.utm, "leads", Number(x.n)));
  vendas.forEach((x) => {
    add(x.utm, "vendas", Number(x.n));
    add(x.utm, "receita", Number(x.valor || 0));
  });
  const usados = new Set<string>();
  const doSite = (id: string, nome: string) => {
    const out = { visitas: 0, leads: 0, vendas: 0, receita: 0 };
    for (const k of new Set([norm(id), norm(nome)])) {
      const g = porUtm.get(k);
      if (!g) continue;
      usados.add(k);
      out.visitas += g.visitas;
      out.leads += g.leads;
      out.vendas += g.vendas;
      out.receita += g.receita;
    }
    return out;
  };

  const mapa = new Map(numeros.map((n) => [`${n.plataforma}|${n.id_externo}`, n._sum]));
  const linhas: LinhaCampanha[] = campanhas
    .map((c) => {
      const s = mapa.get(`${c.plataforma}|${c.id_externo}`);
      const site = doSite(c.id_externo, c.nome);
      const gasto = s?.gasto ?? 0;
      return {
        plataforma: c.plataforma as Plataforma,
        id: c.id_externo,
        nome: c.nome,
        status: c.status,
        objetivo: c.objetivo,
        moeda: c.moeda,
        orcamentoDiario: c.orcamento_diario,
        orcamentoEditavel:
          c.status !== "REMOVIDA" &&
          c.orcamento_diario != null &&
          (c.plataforma === "META" || !!c.orcamento_ref),
        compartilhado: c.orcamento_compartilhado,
        gasto,
        gastoUYU: emUYU(gasto, c.moeda),
        impressoes: s?.impressoes ?? 0,
        cliques: s?.cliques ?? 0,
        leadsPlataforma: s?.leads ?? 0,
        comprasPlataforma: s?.conversoes ?? 0,
        visitasSite: site.visitas,
        leadsSite: site.leads,
        vendasSite: site.vendas,
        receitaSite: site.receita,
      };
    })
    // Removida sem gasto no período não interessa
    .filter((l) => l.status !== "REMOVIDA" || l.gasto > 0)
    .sort((a, b) => (b.gastoUYU ?? b.gasto) - (a.gastoUYU ?? a.gasto));

  const somaUYU = (ls: LinhaCampanha[]) =>
    ls.some((l) => l.gasto > 0 && l.gastoUYU == null)
      ? null
      : ls.reduce((t, l) => t + (l.gastoUYU ?? 0), 0);
  const totais = (ls: LinhaCampanha[]) => ({
    gastoUYU: somaUYU(ls),
    impressoes: ls.reduce((t, l) => t + l.impressoes, 0),
    cliques: ls.reduce((t, l) => t + l.cliques, 0),
    leadsPlataforma: ls.reduce((t, l) => t + l.leadsPlataforma, 0),
    leadsSite: ls.reduce((t, l) => t + l.leadsSite, 0),
    vendasSite: ls.reduce((t, l) => t + l.vendasSite, 0),
    receitaSite: ls.reduce((t, l) => t + l.receitaSite, 0),
  });
  const anterior = (p?: string) => {
    const rows = anteriores.filter((a) => !p || a.plataforma === p);
    let gastoUYU: number | null = 0;
    for (const a of rows) {
      const v = emUYU(a._sum.gasto ?? 0, moedaDe(a.plataforma));
      if (v == null && (a._sum.gasto ?? 0) > 0) gastoUYU = null;
      else if (gastoUYU != null) gastoUYU += v ?? 0;
    }
    return {
      gastoUYU,
      cliques: rows.reduce((t, a) => t + (a._sum.cliques ?? 0), 0),
      leadsPlataforma: rows.reduce((t, a) => t + (a._sum.leads ?? 0), 0),
    };
  };

  const serieMap = new Map<string, { dia: string; GOOGLE: number; META: number }>();
  for (const s of serieBruta) {
    const g = serieMap.get(s.dia) ?? { dia: s.dia, GOOGLE: 0, META: 0 };
    g[s.plataforma as Plataforma] = emUYU(s._sum.gasto ?? 0, moedaDe(s.plataforma)) ?? 0;
    serieMap.set(s.dia, g);
  }

  // UTMs com resultado no site que não bateram com nenhuma campanha (nome/ID diferente)
  const soltas = [...porUtm.entries()]
    .filter(([k]) => !usados.has(k))
    .map(([utm, g]) => ({ utm, ...g }))
    .sort((a, b) => b.leads + b.vendas * 10 - (a.leads + a.vendas * 10))
    .slice(0, 20);

  const acoes = await prisma.ads_acao.findMany({ orderBy: { id: "desc" }, take: 30 });
  return {
    periodo: { ini: d.ini, fim: d.fim },
    totais: totais(linhas),
    anterior: anterior(),
    porPlataforma: (["GOOGLE", "META"] as Plataforma[]).map((p) => ({
      plataforma: p,
      moeda: moedaDe(p),
      ...totais(linhas.filter((l) => l.plataforma === p)),
      anterior: anterior(p),
    })),
    serie: [...serieMap.values()],
    campanhas: linhas,
    utmSoltas: soltas,
    taxas: Object.fromEntries(taxas),
    acoes: acoes.map((a) => ({
      id: a.id,
      plataforma: a.plataforma,
      nome: a.nome,
      acao: a.acao,
      de: a.de,
      para: a.para,
      ok: a.ok,
      erro: a.erro,
      quando: a.created_at.toISOString(),
    })),
  };
}
