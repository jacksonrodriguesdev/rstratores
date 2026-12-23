// API do Google Ads para a Central de Anúncios (REST + GAQL).
// Precisa de três coisas:
// 1. Conexão OAuth (escopo adwords) com a conta Google que acessa o Google Ads: botão "Conectar"
//    no painel; o refresh token fica em configuracoes (gads_refresh), só no servidor.
//    Usa um OAuth dedicado dos Ads se GOOGLE_ADS_CLIENT_ID/SECRET existirem (projeto do Google
//    Cloud com a API Google Ads ativada); senão cai no GOOGLE_CLIENT_ID do "Entrar com Google".
// 2. Token de desenvolvedor (mkt_gads_dev_token ou MKT_GADS_DEV_TOKEN): conta de gerente (MCC) →
//    Ferramentas → Centro de API.
// 3. ID da conta (mkt_gads_customer_id) e, se ela é gerenciada pela MCC, o ID da MCC
//    (mkt_gads_login_customer_id).
// GADS_API_URL / GADS_TOKEN_URL só servem para testes locais (servidor falso).
import type { CampanhaApi, DiaApi } from "./ads-meta.server";

const API = (process.env.GADS_API_URL || "https://googleads.googleapis.com").replace(/\/+$/, "");
const TOKEN_URL = process.env.GADS_TOKEN_URL || "https://oauth2.googleapis.com/token";
export const ESCOPO_ADS = "https://www.googleapis.com/auth/adwords";
// A API muda de versão algumas vezes por ano; usa a mais nova que responder
const VERSOES = (process.env.GADS_API_VERSAO || "v24,v23,v22,v21,v20").split(",");

// OAuth dedicado dos Ads (projeto Cloud próprio com a API Google Ads ativada); cai no login se faltar
const idOAuth = () => process.env.GOOGLE_ADS_CLIENT_ID || process.env.GOOGLE_CLIENT_ID!;
const segredoOAuth = () =>
  process.env.GOOGLE_ADS_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET!;

const soDigitos = (s: string) => s.replace(/\D/g, "");

async function lerConfig() {
  const { configMarketing } = await import("./marketing-config.server");
  const { prisma } = await import("./prisma");
  const c = await configMarketing();
  const ref = await prisma.configuracoes.findMany({
    where: { chave: { in: ["gads_refresh", "gads_email"] } },
  });
  const m = Object.fromEntries(ref.map((r) => [r.chave, r.valor]));
  return {
    cliente: soDigitos(c.mkt_gads_customer_id),
    gerente: soDigitos(c.mkt_gads_login_customer_id),
    devToken: c.mkt_gads_dev_token,
    refresh: m.gads_refresh || "",
    email: m.gads_email || null,
  };
}

export async function estadoGoogleAds() {
  const c = await lerConfig();
  return {
    conectado: !!c.refresh,
    email: c.email,
    temCliente: !!c.cliente,
    temDevToken: !!c.devToken,
    pronto: !!(c.refresh && c.cliente && c.devToken),
  };
}

// ---------- OAuth ----------
export function urlConectarAds(redirect: string, state: string) {
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  u.search = new URLSearchParams({
    client_id: idOAuth(),
    redirect_uri: redirect,
    response_type: "code",
    scope: `openid email ${ESCOPO_ADS}`,
    access_type: "offline",
    prompt: "consent",
    state,
  }).toString();
  return u.toString();
}

export async function concluirConexaoAds(code: string, redirect: string) {
  const r = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: idOAuth(),
      client_secret: segredoOAuth(),
      redirect_uri: redirect,
      grant_type: "authorization_code",
    }),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || !j.refresh_token)
    throw new Error(j.error_description || j.error || "o Google não devolveu a autorização");
  if (!String(j.scope || "").includes(ESCOPO_ADS))
    throw new Error("A permissão do Google Ads não foi marcada. Conecte de novo e marque a caixa.");
  let email: string | null = null;
  try {
    email = JSON.parse(Buffer.from(String(j.id_token).split(".")[1], "base64url").toString()).email;
  } catch {
    /* sem e-mail: só informativo */
  }
  acesso = { token: j.access_token, expira: Date.now() + (Number(j.expires_in) || 3600) * 1000 };
  await gravar({ gads_refresh: j.refresh_token, gads_email: email });
}

async function gravar(v: Record<string, string | null>) {
  const { prisma } = await import("./prisma");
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

export async function desconectarAds() {
  const c = await lerConfig();
  if (c.refresh)
    await fetch("https://oauth2.googleapis.com/revoke", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: c.refresh }),
    }).catch(() => {});
  acesso = null;
  await gravar({ gads_refresh: null, gads_email: null });
}

let acesso: { token: string; expira: number } | null = null;
async function token(refresh: string) {
  if (acesso && acesso.expira - Date.now() > 60_000) return acesso.token;
  const r = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: idOAuth(),
      client_secret: segredoOAuth(),
      refresh_token: refresh,
      grant_type: "refresh_token",
    }),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token)
    throw new Error(
      j.error === "invalid_grant"
        ? "Google Ads: a autorização expirou ou foi removida. Conecte de novo."
        : `Google Ads: ${j.error_description || j.error || r.status}`,
    );
  acesso = { token: j.access_token, expira: Date.now() + (Number(j.expires_in) || 3600) * 1000 };
  return acesso.token;
}

let versao: string | null = null;
async function chamar(caminho: string, corpo: unknown) {
  const c = await lerConfig();
  if (!c.refresh) throw new Error("Google Ads: conecte a conta Google no painel.");
  if (!c.devToken) throw new Error("Google Ads: falta o token de desenvolvedor.");
  if (!c.cliente) throw new Error("Google Ads: falta o ID da conta (123-456-7890).");
  const headers = {
    Authorization: `Bearer ${await token(c.refresh)}`,
    "developer-token": c.devToken,
    "Content-Type": "application/json",
    ...(c.gerente && { "login-customer-id": c.gerente }),
  };
  const lista = versao ? [versao] : VERSOES;
  let ultimo = "";
  for (const v of lista) {
    const r = await fetch(`${API}/${v}/customers/${c.cliente}/${caminho}`, {
      method: "POST",
      headers,
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(60_000),
    });
    const texto = await r.text();
    let j: any = null;
    try {
      j = JSON.parse(texto);
    } catch {
      j = null;
    }
    // Versão que não existe (nova demais ou já desligada): tenta a próxima
    if (r.status === 404 && !versao) {
      ultimo = `versão ${v} indisponível`;
      continue;
    }
    const erro = (Array.isArray(j) ? j[0]?.error : j?.error) ?? null;
    if (!r.ok || erro) {
      const det = erro?.details?.[0]?.errors?.[0];
      const codigo = det?.errorCode ? Object.values(det.errorCode)[0] : null;
      const msg =
        codigo === "DEVELOPER_TOKEN_NOT_APPROVED"
          ? "o token de desenvolvedor ainda só funciona com contas de teste. No Centro de API da MCC, peça o acesso “Explorador” ou “Básico”."
          : codigo === "USER_PERMISSION_DENIED"
            ? "a conta Google conectada não tem acesso a esta conta do Google Ads (confira o ID e, se houver, o ID da MCC)."
            : det?.message || erro?.message || `HTTP ${r.status}`;
      throw new Error(`Google Ads: ${msg}`);
    }
    versao = v;
    return j;
  }
  throw new Error(`Google Ads: nenhuma versão da API respondeu (${ultimo}).`);
}

// Consulta GAQL (searchStream devolve uma lista de lotes)
async function gaql(query: string): Promise<any[]> {
  const j = await chamar("googleAds:searchStream", { query });
  return (Array.isArray(j) ? j : [j]).flatMap((lote: any) => lote.results ?? []);
}

export async function contaGoogle() {
  const r = await gaql("SELECT customer.descriptive_name, customer.currency_code FROM customer");
  return {
    nome: String(r[0]?.customer?.descriptiveName ?? ""),
    moeda: String(r[0]?.customer?.currencyCode ?? "USD"),
  };
}

const STATUS: Record<string, CampanhaApi["status"]> = {
  ENABLED: "ATIVA",
  PAUSED: "PAUSADA",
  REMOVED: "REMOVIDA",
};
const micros = (v: unknown) => Number(v || 0) / 1e6;

export async function campanhasGoogle(): Promise<CampanhaApi[]> {
  const r = await gaql(
    `SELECT campaign.id, campaign.name, campaign.status, campaign.advertising_channel_type,
            campaign_budget.amount_micros, campaign_budget.resource_name, campaign_budget.explicitly_shared
     FROM campaign WHERE campaign.status != 'REMOVED'`,
  );
  return r.map((x) => ({
    id: String(x.campaign.id),
    nome: String(x.campaign.name),
    status: STATUS[x.campaign.status] ?? "OUTRO",
    statusOrigem: String(x.campaign.status ?? ""),
    orcamentoDiario:
      x.campaignBudget?.amountMicros != null ? micros(x.campaignBudget.amountMicros) : null,
    orcamentoRef: x.campaignBudget?.resourceName ?? null,
    compartilhado: !!x.campaignBudget?.explicitlyShared,
    objetivo: x.campaign.advertisingChannelType ?? null,
  }));
}

export async function diasGoogle(ini: string, fim: string): Promise<DiaApi[]> {
  const r = await gaql(
    `SELECT campaign.id, segments.date, metrics.cost_micros, metrics.impressions, metrics.clicks,
            metrics.conversions, metrics.conversions_value
     FROM campaign WHERE segments.date BETWEEN '${ini}' AND '${fim}'`,
  );
  return r.map((x) => ({
    id: String(x.campaign.id),
    dia: String(x.segments.date),
    gasto: micros(x.metrics?.costMicros),
    impressoes: Number(x.metrics?.impressions || 0),
    cliques: Number(x.metrics?.clicks || 0),
    // No Google, as "conversões" são as ações configuradas (lead do WhatsApp, cadastro, compra)
    conversoes: 0,
    valorConv: Number(x.metrics?.conversionsValue || 0),
    leads: Number(x.metrics?.conversions || 0),
  }));
}

export async function statusGoogle(id: string, ativa: boolean) {
  const c = await lerConfig();
  await chamar("campaigns:mutate", {
    operations: [
      {
        update: {
          resourceName: `customers/${c.cliente}/campaigns/${id}`,
          status: ativa ? "ENABLED" : "PAUSED",
        },
        updateMask: "status",
      },
    ],
  });
}

export async function orcamentoGoogle(orcamentoRef: string, valor: number) {
  await chamar("campaignBudgets:mutate", {
    operations: [
      {
        update: { resourceName: orcamentoRef, amountMicros: String(Math.round(valor * 1e6)) },
        updateMask: "amount_micros",
      },
    ],
  });
}

// ---------- Detalhe de uma campanha (grupos, anúncios, palavras-chave, termos) ----------
const metricas = (m: any) => ({
  impressoes: Number(m?.impressions || 0),
  cliques: Number(m?.clicks || 0),
  custo: micros(m?.costMicros),
  conversoes: Number(m?.conversions || 0),
});
const CORRESP: Record<string, string> = { EXACT: "Exata", PHRASE: "Frase", BROAD: "Ampla" };
const correspOrigem = (s: string) => (s === "Exata" ? "EXACT" : s === "Ampla" ? "BROAD" : "PHRASE");
const textos = (a: any): string[] =>
  Array.isArray(a) ? a.map((x) => String(x?.text ?? "")).filter(Boolean) : [];

export type DetalheGoogle = Awaited<ReturnType<typeof detalheCampanhaGoogle>>;

export async function detalheCampanhaGoogle(campanhaId: string, ini: string, fim: string) {
  const id = soDigitos(campanhaId);
  const periodo = `segments.date BETWEEN '${ini}' AND '${fim}'`;
  const [grupos, anuncios, kwEstrutura, kwMetricas, termos, negativas] = await Promise.all([
    gaql(
      `SELECT ad_group.id, ad_group.name, ad_group.status, metrics.impressions, metrics.clicks,
              metrics.cost_micros, metrics.conversions
       FROM ad_group WHERE campaign.id = ${id} AND ad_group.status != 'REMOVED' AND ${periodo}`,
    ),
    gaql(
      `SELECT ad_group_ad.ad.id, ad_group_ad.status, ad_group_ad.ad.type, ad_group_ad.ad.final_urls,
              ad_group_ad.ad.responsive_search_ad.headlines,
              ad_group_ad.ad.responsive_search_ad.descriptions, ad_group.id, ad_group.name,
              metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions
       FROM ad_group_ad WHERE campaign.id = ${id} AND ad_group_ad.status != 'REMOVED' AND ${periodo}`,
    ),
    gaql(
      `SELECT ad_group_criterion.criterion_id, ad_group_criterion.keyword.text,
              ad_group_criterion.keyword.match_type, ad_group_criterion.status,
              ad_group_criterion.cpc_bid_micros, ad_group.id, ad_group.name
       FROM ad_group_criterion WHERE campaign.id = ${id} AND ad_group_criterion.type = 'KEYWORD'
         AND ad_group_criterion.negative = false AND ad_group_criterion.status != 'REMOVED'`,
    ),
    gaql(
      `SELECT ad_group_criterion.criterion_id, metrics.impressions, metrics.clicks,
              metrics.cost_micros, metrics.conversions
       FROM keyword_view WHERE campaign.id = ${id} AND ${periodo}`,
    ),
    gaql(
      `SELECT search_term_view.search_term, search_term_view.status, ad_group.name,
              metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions
       FROM search_term_view WHERE campaign.id = ${id} AND ${periodo}
       ORDER BY metrics.impressions DESC LIMIT 150`,
    ),
    gaql(
      `SELECT campaign_criterion.criterion_id, campaign_criterion.keyword.text,
              campaign_criterion.keyword.match_type
       FROM campaign_criterion WHERE campaign.id = ${id} AND campaign_criterion.type = 'KEYWORD'
         AND campaign_criterion.negative = true`,
    ),
  ]);

  const mKw = new Map(
    kwMetricas.map((x) => [String(x.adGroupCriterion.criterionId), metricas(x.metrics)]),
  );

  return {
    grupos: grupos.map((x) => ({
      id: String(x.adGroup.id),
      nome: String(x.adGroup.name),
      status: STATUS[x.adGroup.status] ?? "OUTRO",
      ...metricas(x.metrics),
    })),
    anuncios: anuncios.map((x) => ({
      id: String(x.adGroupAd.ad.id),
      grupoId: String(x.adGroup.id),
      grupoNome: String(x.adGroup.name),
      status: STATUS[x.adGroupAd.status] ?? "OUTRO",
      tipo: String(x.adGroupAd.ad.type ?? ""),
      urls: Array.isArray(x.adGroupAd.ad.finalUrls) ? (x.adGroupAd.ad.finalUrls as string[]) : [],
      titulos: textos(x.adGroupAd.ad.responsiveSearchAd?.headlines),
      descricoes: textos(x.adGroupAd.ad.responsiveSearchAd?.descriptions),
      ...metricas(x.metrics),
    })),
    keywords: kwEstrutura.map((x) => {
      const id = String(x.adGroupCriterion.criterionId);
      return {
        id,
        grupoId: String(x.adGroup.id),
        grupoNome: String(x.adGroup.name),
        texto: String(x.adGroupCriterion.keyword?.text ?? ""),
        correspondencia: CORRESP[x.adGroupCriterion.keyword?.matchType] ?? "—",
        status: STATUS[x.adGroupCriterion.status] ?? "OUTRO",
        lance:
          x.adGroupCriterion.cpcBidMicros != null ? micros(x.adGroupCriterion.cpcBidMicros) : null,
        ...(mKw.get(id) ?? { impressoes: 0, cliques: 0, custo: 0, conversoes: 0 }),
      };
    }),
    termos: termos.map((x) => ({
      termo: String(x.searchTermView.searchTerm ?? ""),
      grupo: String(x.adGroup?.name ?? ""),
      situacao: String(x.searchTermView.status ?? "NONE"),
      ...metricas(x.metrics),
    })),
    negativas: negativas.map((x) => ({
      id: String(x.campaignCriterion.criterionId),
      texto: String(x.campaignCriterion.keyword?.text ?? ""),
      correspondencia: CORRESP[x.campaignCriterion.keyword?.matchType] ?? "—",
    })),
  };
}

export async function statusGrupoGoogle(grupoId: string, ativa: boolean) {
  const c = await lerConfig();
  await chamar("adGroups:mutate", {
    operations: [
      {
        update: {
          resourceName: `customers/${c.cliente}/adGroups/${soDigitos(grupoId)}`,
          status: ativa ? "ENABLED" : "PAUSED",
        },
        updateMask: "status",
      },
    ],
  });
}

export async function statusAnuncioGoogle(grupoId: string, adId: string, ativa: boolean) {
  const c = await lerConfig();
  await chamar("adGroupAds:mutate", {
    operations: [
      {
        update: {
          resourceName: `customers/${c.cliente}/adGroupAds/${soDigitos(grupoId)}~${soDigitos(adId)}`,
          status: ativa ? "ENABLED" : "PAUSED",
        },
        updateMask: "status",
      },
    ],
  });
}

export async function statusKeywordGoogle(grupoId: string, criterionId: string, ativa: boolean) {
  const c = await lerConfig();
  await chamar("adGroupCriteria:mutate", {
    operations: [
      {
        update: {
          resourceName: `customers/${c.cliente}/adGroupCriteria/${soDigitos(grupoId)}~${soDigitos(criterionId)}`,
          status: ativa ? "ENABLED" : "PAUSED",
        },
        updateMask: "status",
      },
    ],
  });
}

export async function lanceKeywordGoogle(grupoId: string, criterionId: string, valor: number) {
  const c = await lerConfig();
  await chamar("adGroupCriteria:mutate", {
    operations: [
      {
        update: {
          resourceName: `customers/${c.cliente}/adGroupCriteria/${soDigitos(grupoId)}~${soDigitos(criterionId)}`,
          cpcBidMicros: String(Math.round(valor * 1e6)),
        },
        updateMask: "cpc_bid_micros",
      },
    ],
  });
}

// ---------- Dashboard: recortes por dispositivo, horário, dia e cidade ----------
export type RecorteAds = {
  chave: string;
  rotulo: string;
  impressoes: number;
  cliques: number;
  custo: number; // moeda da conta
  conversoes: number;
};
const DISP_GOOGLE: Record<string, [string, string]> = {
  MOBILE: ["celular", "Celular"],
  DESKTOP: ["computador", "Computador"],
  TABLET: ["tablet", "Tablet"],
  CONNECTED_TV: ["tv", "TV"],
  OTHER: ["outro", "Outro"],
};
const DIA_GOOGLE: Record<string, [string, string]> = {
  MONDAY: ["1", "Seg"],
  TUESDAY: ["2", "Ter"],
  WEDNESDAY: ["3", "Qua"],
  THURSDAY: ["4", "Qui"],
  FRIDAY: ["5", "Sex"],
  SATURDAY: ["6", "Sáb"],
  SUNDAY: ["7", "Dom"],
};
function agrupar(
  rows: any[],
  chaveRotulo: (x: any) => { chave: string; rotulo: string } | null,
): RecorteAds[] {
  const m = new Map<string, RecorteAds>();
  for (const x of rows) {
    const kr = chaveRotulo(x);
    if (!kr || !kr.chave) continue;
    const met = metricas(x.metrics);
    const cur = m.get(kr.chave) ?? {
      ...kr,
      impressoes: 0,
      cliques: 0,
      custo: 0,
      conversoes: 0,
    };
    cur.impressoes += met.impressoes;
    cur.cliques += met.cliques;
    cur.custo += met.custo;
    cur.conversoes += met.conversoes;
    m.set(kr.chave, cur);
  }
  return [...m.values()];
}

export async function dashboardGoogle(ini: string, fim: string) {
  const periodo = `segments.date BETWEEN '${ini}' AND '${fim}'`;
  const M = "metrics.cost_micros, metrics.impressions, metrics.clicks, metrics.conversions";
  const vazio = () => [] as any[];
  const [dev, hora, dow, geo, conta] = await Promise.all([
    gaql(`SELECT segments.device, ${M} FROM campaign WHERE ${periodo}`).catch(vazio),
    gaql(`SELECT segments.hour, ${M} FROM campaign WHERE ${periodo}`).catch(vazio),
    gaql(`SELECT segments.day_of_week, ${M} FROM campaign WHERE ${periodo}`).catch(vazio),
    gaql(`SELECT segments.geo_target_city, ${M} FROM user_location_view WHERE ${periodo}`).catch(
      vazio,
    ),
    contaGoogle(),
  ]);

  const dispositivos = agrupar(dev, (x) => {
    const d = String(x.segments?.device ?? "");
    const r = DISP_GOOGLE[d];
    return d ? { chave: r?.[0] ?? d.toLowerCase(), rotulo: r?.[1] ?? d } : null;
  });
  const horas = agrupar(hora, (x) => {
    const h = x.segments?.hour;
    return h != null ? { chave: String(h), rotulo: `${h}h` } : null;
  });
  const diasSemana = agrupar(dow, (x) => {
    const d = String(x.segments?.dayOfWeek ?? "");
    const r = DIA_GOOGLE[d];
    return r ? { chave: r[0], rotulo: r[1] } : null;
  });
  const cidades = agrupar(geo, (x) => {
    const c = String(x.segments?.geoTargetCity ?? "");
    return c ? { chave: c, rotulo: c } : null;
  });
  // Resolve os nomes das cidades (o segmento vem como "geoTargetConstants/123")
  const ids = cidades.map((c) => c.chave).filter(Boolean);
  if (ids.length) {
    const nomes = await gaql(
      `SELECT geo_target_constant.resource_name, geo_target_constant.name
       FROM geo_target_constant
       WHERE geo_target_constant.resource_name IN (${ids.map((i) => `'${i}'`).join(",")})`,
    ).catch(vazio);
    const mapa = new Map(
      nomes.map((n) => [
        String(n.geoTargetConstant?.resourceName ?? ""),
        String(n.geoTargetConstant?.name ?? ""),
      ]),
    );
    for (const c of cidades) {
      const nome = mapa.get(c.chave);
      c.chave = (nome || c.rotulo).toLowerCase();
      c.rotulo = nome || "—";
    }
  }
  return { moeda: conta.moeda, dispositivos, horas, diasSemana, locais: cidades };
}

// ---------- Criar campanha de Busca (Search) ----------
export type NovaCampanhaGoogle = {
  nome: string;
  orcamentoDiario: number; // moeda da conta (R$)
  lance: "manual" | "cliques";
  cpcMax: number | null; // R$, só no lance manual
  cidades: string[]; // vazio = todo o Uruguai
  palavras: string[];
  correspondencia: string; // Ampla | Frase | Exata
  titulos: string[]; // RSA (3–15, até 30 caracteres)
  descricoes: string[]; // RSA (2–4, até 90 caracteres)
  url: string;
};
const URUGUAI = "geoTargetConstants/2858";
const ESPANHOL = "languageConstants/1003";

// Resolve nomes de cidades do Uruguai para os IDs do Google (vazio = país inteiro)
async function resolverCidadesUY(nomes: string[]): Promise<string[]> {
  if (!nomes.length) return [URUGUAI];
  const rows = await gaql(
    `SELECT geo_target_constant.resource_name, geo_target_constant.name
     FROM geo_target_constant
     WHERE geo_target_constant.country_code = 'UY' AND geo_target_constant.status = 'ENABLED'`,
  ).catch(() => [] as any[]);
  const norm = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const querem = new Set(nomes.map(norm));
  const achados: string[] = [];
  for (const r of rows) {
    const nm = norm(String(r.geoTargetConstant?.name ?? ""));
    const rn = String(r.geoTargetConstant?.resourceName ?? "");
    if (nm && rn && querem.has(nm) && !achados.includes(rn)) achados.push(rn);
  }
  return achados.length ? achados : [URUGUAI];
}

export async function criarCampanhaBuscaGoogle(d: NovaCampanhaGoogle) {
  const c = await lerConfig();
  const cid = c.cliente;
  const R = (t: string, n: number) => `customers/${cid}/${t}/${n}`;
  const emMicros = (v: number) => String(Math.round(v * 1e6));
  const locais = await resolverCidadesUY(d.cidades);
  const matchType = correspOrigem(d.correspondencia);

  const campanha: any = {
    resourceName: R("campaigns", -2),
    name: d.nome,
    // Começa PAUSADA para você revisar antes de gastar
    status: "PAUSED",
    advertisingChannelType: "SEARCH",
    campaignBudget: R("campaignBudgets", -1),
    networkSettings: {
      targetGoogleSearch: true,
      targetSearchNetwork: true,
      targetContentNetwork: false,
      targetPartnerSearchNetwork: false,
    },
  };
  if (d.lance === "cliques") campanha.targetSpend = {};
  else campanha.manualCpc = { enhancedCpcEnabled: false };

  const grupo: any = {
    resourceName: R("adGroups", -3),
    name: `${d.nome} · grupo`,
    campaign: R("campaigns", -2),
    status: "ENABLED",
    type: "SEARCH_STANDARD",
  };
  if (d.lance === "manual") grupo.cpcBidMicros = emMicros(d.cpcMax && d.cpcMax > 0 ? d.cpcMax : 2);

  const ops: any[] = [
    {
      campaignBudgetOperation: {
        create: {
          resourceName: R("campaignBudgets", -1),
          name: `${d.nome} · orçamento ${Date.now()}`,
          amountMicros: emMicros(d.orcamentoDiario),
          deliveryMethod: "STANDARD",
          explicitlyShared: false,
        },
      },
    },
    { campaignOperation: { create: campanha } },
    { adGroupOperation: { create: grupo } },
    {
      adGroupAdOperation: {
        create: {
          adGroup: R("adGroups", -3),
          status: "ENABLED",
          ad: {
            finalUrls: [d.url],
            responsiveSearchAd: {
              headlines: d.titulos.map((text) => ({ text })),
              descriptions: d.descricoes.map((text) => ({ text })),
            },
          },
        },
      },
    },
    ...d.palavras.map((text, i) => ({
      adGroupCriterionOperation: {
        create: {
          resourceName: R("adGroupCriteria", -100 - i),
          adGroup: R("adGroups", -3),
          status: "ENABLED",
          keyword: { text, matchType },
        },
      },
    })),
    ...locais.map((loc) => ({
      campaignCriterionOperation: {
        create: { campaign: R("campaigns", -2), location: { geoTargetConstant: loc } },
      },
    })),
    {
      campaignCriterionOperation: {
        create: { campaign: R("campaigns", -2), language: { languageConstant: ESPANHOL } },
      },
    },
  ];

  const resp = await chamar("googleAds:mutate", {
    mutateOperations: ops,
    responseContentType: "RESOURCE_NAME_ONLY",
  });
  const results: any[] = resp?.mutateOperationResponses ?? [];
  const nomeRec = results.find((r) => r.campaignResult)?.campaignResult?.resourceName ?? "";
  return { id: String(nomeRec.split("/").pop() ?? ""), cidades: locais.length };
}

export async function negativaCampanhaGoogle(campanhaId: string, texto: string, corresp: string) {
  const c = await lerConfig();
  await chamar("campaignCriteria:mutate", {
    operations: [
      {
        create: {
          campaign: `customers/${c.cliente}/campaigns/${soDigitos(campanhaId)}`,
          negative: true,
          keyword: { text: texto, matchType: correspOrigem(corresp) },
        },
      },
    ],
  });
}
