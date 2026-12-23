// API de Marketing do Meta (Facebook/Instagram Ads) para a Central de Anúncios.
// Usa a conta de anúncios (mkt_meta_ad_account, "act_123…") e o token do usuário do sistema
// (mkt_meta_ads_token) cadastrados em Marketing → Integrações. Para ler basta ads_read; para
// pausar/ativar e mudar orçamento o token precisa de ads_management.
// META_GRAPH_URL só serve para testes locais (servidor falso).
const GRAPH = (process.env.META_GRAPH_URL || "https://graph.facebook.com").replace(/\/+$/, "");
const VERSAO = "v21.0";

export type CampanhaApi = {
  id: string;
  nome: string;
  status: "ATIVA" | "PAUSADA" | "REMOVIDA" | "OUTRO";
  statusOrigem: string;
  orcamentoDiario: number | null; // moeda da conta
  orcamentoRef: string | null;
  compartilhado: boolean;
  objetivo: string | null;
};
export type DiaApi = {
  id: string;
  dia: string;
  gasto: number;
  impressoes: number;
  cliques: number;
  conversoes: number;
  valorConv: number;
  leads: number;
};

// Uma ou mais contas, separadas por vírgula ("act_1, act_2"): por exemplo a do Facebook e a que o
// app do Instagram cria quando se impulsiona um post de lá. A primeira é a principal (criar
// anúncio, moeda dos totais); o painel soma todas.
export function listaContas(v: string) {
  const ids = String(v ?? "")
    .split(/[\s,;]+/)
    .map((x) => x.replace(/^act_/i, "").replace(/\D/g, ""))
    .filter(Boolean);
  return [...new Set(ids)].map((x) => `act_${x}`);
}

export async function cfg() {
  const { configMarketing } = await import("./marketing-config.server");
  const c = await configMarketing();
  let contas = listaContas(c.mkt_meta_ad_account);
  let token = c.mkt_meta_ads_token;
  // Sem token colado em Integrações: usa a conexão «Conectar Facebook» (Instagram e Facebook)
  if (!token) {
    const { anunciosDaConexao } = await import("./facebook.server");
    const fb = await anunciosDaConexao().catch(() => null);
    if (fb) {
      token = fb.token;
      if (!contas.length) contas = listaContas(fb.conta);
    }
  }
  return { conta: contas[0] ?? "", contas, token };
}
export async function metaConfigurado() {
  const c = await cfg();
  return !!(c.conta && c.token);
}

// Contas que o token consegue ler. Os valores de uma conta em outra moeda são convertidos para a
// moeda da principal (fator) para virar um número só. Conta sem acesso fica de fora e é avisada.
export type ContaMeta = { id: string; nome: string; moeda: string; fator: number };
let cacheContas: {
  chave: string;
  ate: number;
  v: Promise<{ contas: ContaMeta[]; semAcesso: Array<{ id: string; erro: string }> }>;
} | null = null;
export async function contasMeta() {
  const c = await cfg();
  const chave = `${c.contas.join(",")}:${c.token.slice(-12)}`;
  if (cacheContas && cacheContas.chave === chave && cacheContas.ate > Date.now())
    return cacheContas.v;
  const v = (async () => {
    const lidas = await Promise.all(
      c.contas.map(async (id): Promise<Omit<ContaMeta, "fator"> | { id: string; erro: string }> => {
        try {
          const j = await chamar(id, { fields: "name,currency" });
          return { id, nome: String(j.name ?? id), moeda: String(j.currency ?? "USD") };
        } catch (e: any) {
          return { id, erro: String(e?.message ?? e) };
        }
      }),
    );
    const principal = lidas[0];
    if (!principal) throw new Error("Meta: falta a conta de anúncios ou o token.");
    if ("erro" in principal) throw new Error(principal.erro);
    const { taxaUYU } = await import("./ads.server");
    const taxaP = await taxaUYU(principal.moeda).catch(() => null);
    const contas: ContaMeta[] = [];
    const semAcesso: Array<{ id: string; erro: string }> = [];
    for (const l of lidas) {
      if ("erro" in l) {
        semAcesso.push({ id: l.id, erro: l.erro });
        continue;
      }
      let fator = 1;
      if (l.moeda !== principal.moeda) {
        const t = await taxaUYU(l.moeda).catch(() => null);
        if (!t || !taxaP) {
          semAcesso.push({ id: l.id, erro: `sem câmbio de ${l.moeda} para ${principal.moeda}` });
          continue;
        }
        fator = t / taxaP;
      }
      contas.push({ ...l, fator });
    }
    return { contas, semAcesso };
  })();
  v.catch(() => (cacheContas = null));
  cacheContas = { chave, ate: Date.now() + 10 * 60_000, v };
  return v;
}

// Roda a mesma consulta em cada conta e junta tudo
export async function emCadaConta<T>(fn: (c: ContaMeta) => Promise<T[]>): Promise<T[]> {
  const { contas } = await contasMeta();
  return (await Promise.all(contas.map(fn))).flat();
}

// Fator de moeda da conta dona de uma campanha/conjunto (para gravar orçamento na moeda certa)
export async function fatorDoObjeto(id: string) {
  const { contas } = await contasMeta();
  if (contas.length < 2) return 1;
  const j = await chamar(id, { fields: "account_id" });
  return contas.find((c) => c.id === `act_${j.account_id}`)?.fator ?? 1;
}

export async function chamar(
  caminho: string,
  params: Record<string, string> = {},
  metodo: "GET" | "POST" = "GET",
) {
  const c = await cfg();
  if (!c.conta || !c.token) throw new Error("Meta: falta a conta de anúncios ou o token.");
  const corpo = new URLSearchParams({ ...params, access_token: c.token });
  const url = caminho.startsWith("http") ? caminho : `${GRAPH}/${VERSAO}/${caminho}`;
  const r = await fetch(metodo === "GET" ? `${url}${url.includes("?") ? "&" : "?"}${corpo}` : url, {
    method: metodo,
    ...(metodo === "POST" && {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: corpo,
    }),
    signal: AbortSignal.timeout(30_000),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || j.error) {
    const e = j.error ?? {};
    const msg =
      e.code === 190
        ? "o token do Meta expirou ou foi revogado"
        : e.code === 200 || e.code === 10
          ? "o token não tem permissão (precisa de ads_read para ler e ads_management para alterar)"
          : e.error_user_msg || e.message || `HTTP ${r.status}`;
    throw new Error(`Meta: ${msg}`);
  }
  return j;
}

// Percorre as páginas ("paging.next") da Graph API
export async function todas(caminho: string, params: Record<string, string>) {
  const out: any[] = [];
  let j = await chamar(caminho, params);
  for (let i = 0; i < 50; i++) {
    out.push(...(j.data ?? []));
    if (!j.paging?.next) break;
    // O "next" já traz o token; troca o host para o configurado (testes)
    const prox = String(j.paging.next).replace(/^https:\/\/graph\.facebook\.com/, GRAPH);
    const r = await fetch(prox, { signal: AbortSignal.timeout(30_000) });
    j = await r.json();
    if (j.error) throw new Error(`Meta: ${j.error.message}`);
  }
  return out;
}

export async function contaMeta() {
  const c = await cfg();
  const j = await chamar(c.conta, { fields: "name,currency,account_status,timezone_name" });
  return {
    nome: String(j.name ?? ""),
    moeda: String(j.currency ?? "USD"),
    status: Number(j.account_status),
  };
}

const STATUS: Record<string, CampanhaApi["status"]> = {
  ACTIVE: "ATIVA",
  PAUSED: "PAUSADA",
  DELETED: "REMOVIDA",
  ARCHIVED: "REMOVIDA",
};

export async function campanhasMeta(): Promise<CampanhaApi[]> {
  return emCadaConta(async (c) => {
    const rows = await todas(`${c.id}/campaigns`, {
      fields: "id,name,status,effective_status,daily_budget,lifetime_budget,objective",
      limit: "200",
    });
    return rows.map((x) => ({
      id: String(x.id),
      nome: String(x.name ?? x.id),
      status: STATUS[x.status] ?? "OUTRO",
      statusOrigem: String(x.effective_status ?? x.status ?? ""),
      // O Meta guarda o orçamento na menor unidade da moeda (centavos)
      orcamentoDiario: x.daily_budget ? (Number(x.daily_budget) / 100) * c.fator : null,
      orcamentoRef: x.daily_budget ? "campanha" : x.lifetime_budget ? "vitalicio" : "conjunto",
      compartilhado: false,
      objetivo: x.objective ? String(x.objective) : null,
    }));
  });
}

// Ações que contam como lead (formulário, pixel, conversa iniciada no WhatsApp/Messenger)
const LEADS = [
  "lead",
  "onsite_conversion.lead_grouped",
  "offsite_conversion.fb_pixel_lead",
  "onsite_conversion.messaging_conversation_started_7d",
  "contact",
  "offsite_conversion.fb_pixel_contact",
];
const soma = (lista: any[] | undefined, tipos: string[]) =>
  (lista ?? [])
    .filter((a) => tipos.includes(a.action_type))
    .reduce((t, a) => t + Number(a.value || 0), 0);
// "purchase" já soma pixel + API de Conversões; se não vier, usa o do pixel
const compra = (lista: any[] | undefined) => {
  const p = (lista ?? []).find(
    (a) => a.action_type === "purchase" || a.action_type === "omni_purchase",
  );
  if (p) return Number(p.value || 0);
  return soma(lista, ["offsite_conversion.fb_pixel_purchase"]);
};

export async function diasMeta(ini: string, fim: string): Promise<DiaApi[]> {
  return emCadaConta(async (c) => {
    const rows = await todas(`${c.id}/insights`, {
      level: "campaign",
      time_increment: "1",
      time_range: JSON.stringify({ since: ini, until: fim }),
      fields: "campaign_id,spend,impressions,clicks,actions,action_values",
      limit: "500",
    });
    return rows.map((x) => ({
      id: String(x.campaign_id),
      dia: String(x.date_start),
      gasto: Number(x.spend || 0) * c.fator,
      impressoes: Number(x.impressions || 0),
      cliques: Number(x.clicks || 0),
      conversoes: compra(x.actions),
      valorConv: compra(x.action_values) * c.fator,
      leads: soma(x.actions, LEADS),
    }));
  });
}

// ---------- Dashboard: recortes por dispositivo, horário e região ----------
export type RecorteAds = {
  chave: string;
  rotulo: string;
  impressoes: number;
  cliques: number;
  custo: number; // moeda da conta principal
  conversoes: number;
};
const DISP_META: Record<string, [string, string]> = {
  mobile: ["celular", "Celular"],
  desktop: ["computador", "Computador"],
  tablet: ["tablet", "Tablet"],
  connected_tv: ["tv", "TV"],
};

export async function dashboardMeta(ini: string, fim: string) {
  const { contas } = await contasMeta();
  const moeda = contas[0]?.moeda ?? "USD";
  const dispositivos = new Map<string, RecorteAds>();
  const horas = new Map<string, RecorteAds>();
  const locais = new Map<string, RecorteAds>();
  const base = (brk: string) => ({
    level: "account",
    time_range: JSON.stringify({ since: ini, until: fim }),
    fields: "spend,impressions,clicks,actions",
    breakdowns: brk,
    limit: "500",
  });
  const acc = (
    m: Map<string, RecorteAds>,
    chave: string,
    rotulo: string,
    x: any,
    fator: number,
  ) => {
    const cur = m.get(chave) ?? {
      chave,
      rotulo,
      impressoes: 0,
      cliques: 0,
      custo: 0,
      conversoes: 0,
    };
    cur.impressoes += Number(x.impressions || 0);
    cur.cliques += Number(x.clicks || 0);
    cur.custo += Number(x.spend || 0) * fator;
    cur.conversoes += soma(x.actions, LEADS);
    m.set(chave, cur);
  };
  await Promise.all(
    contas.map(async (c) => {
      const [d, r, h] = await Promise.all([
        todas(`${c.id}/insights`, base("device_platform")).catch(() => []),
        todas(`${c.id}/insights`, base("region")).catch(() => []),
        todas(`${c.id}/insights`, base("hourly_stats_aggregated_by_advertiser_time_zone")).catch(
          () => [],
        ),
      ]);
      for (const x of d) {
        const k = String(x.device_platform || "outro").toLowerCase();
        const dd = DISP_META[k];
        acc(dispositivos, dd?.[0] ?? k, dd?.[1] ?? k, x, c.fator);
      }
      for (const x of r) {
        const reg = String(x.region || "—");
        acc(locais, reg.toLowerCase(), reg, x, c.fator);
      }
      for (const x of h) {
        const hh = String(x.hourly_stats_aggregated_by_advertiser_time_zone || "");
        const n = parseInt(hh.slice(0, 2), 10);
        if (!Number.isNaN(n)) acc(horas, String(n), `${n}h`, x, c.fator);
      }
    }),
  );
  return {
    moeda,
    dispositivos: [...dispositivos.values()],
    horas: [...horas.values()],
    locais: [...locais.values()],
  };
}

// ---------- Criar campanha de Tráfego (Meta) ----------
// Páginas do Facebook que o token enxerga (para o criativo do anúncio)
export async function paginasMeta(): Promise<Array<{ id: string; nome: string }>> {
  const j = await chamar("me/accounts", { fields: "id,name", limit: "100" }).catch(() => ({
    data: [],
  }));
  return (j.data ?? []).map((p: any) => ({ id: String(p.id), nome: String(p.name ?? p.id) }));
}

export type NovaCampanhaMeta = {
  nome: string;
  pageId: string;
  orcamentoDiario: number; // moeda da conta
  url: string;
  mensagem: string;
  titulo: string;
  descricao: string;
  imagem: string; // URL (opcional)
};

export async function criarCampanhaTrafegoMeta(d: NovaCampanhaMeta) {
  const c = await cfg();
  if (!c.conta) throw new Error("Meta: configure a conta de anúncios.");
  // 1) Campanha (objetivo Tráfego, pausada)
  const camp = await chamar(
    `${c.conta}/campaigns`,
    {
      name: d.nome,
      objective: "OUTCOME_TRAFFIC",
      status: "PAUSED",
      special_ad_categories: "[]",
    },
    "POST",
  );
  const campaignId = String(camp.id);
  // 2) Conjunto (orçamento diário, Uruguai, otimiza para cliques no link)
  const adset = await chamar(
    `${c.conta}/adsets`,
    {
      name: `${d.nome} · conjunto`,
      campaign_id: campaignId,
      daily_budget: String(Math.round(d.orcamentoDiario * 100)),
      billing_event: "IMPRESSIONS",
      optimization_goal: "LINK_CLICKS",
      bid_strategy: "LOWEST_COST_WITHOUT_CAP",
      targeting: JSON.stringify({ geo_locations: { countries: ["UY"] } }),
      status: "PAUSED",
    },
    "POST",
  );
  const adsetId = String(adset.id);
  // 3) Criativo (usa a Página + link para o site)
  const story = {
    page_id: d.pageId,
    link_data: {
      message: d.mensagem,
      link: d.url,
      name: d.titulo,
      description: d.descricao,
      ...(d.imagem ? { picture: d.imagem } : {}),
    },
  };
  const creative = await chamar(
    `${c.conta}/adcreatives`,
    { name: `${d.nome} · criativo`, object_story_spec: JSON.stringify(story) },
    "POST",
  );
  const creativeId = String(creative.id);
  // 4) Anúncio (pausado)
  const ad = await chamar(
    `${c.conta}/ads`,
    {
      name: `${d.nome} · anúncio`,
      adset_id: adsetId,
      creative: JSON.stringify({ creative_id: creativeId }),
      status: "PAUSED",
    },
    "POST",
  );
  return { id: campaignId, adId: String(ad.id) };
}

export async function statusMeta(id: string, ativa: boolean) {
  await chamar(id, { status: ativa ? "ACTIVE" : "PAUSED" }, "POST");
}

// valor na moeda da conta principal
export async function orcamentoMeta(id: string, valor: number) {
  const fator = await fatorDoObjeto(id);
  await chamar(id, { daily_budget: String(Math.round((valor / fator) * 100)) }, "POST");
}
