import { createServerFn } from "@tanstack/react-start";

// Admin → Central de Anúncios. A lógica fica em ads.server.ts (+ ads-meta / ads-google).
const admin = async () => {
  const { assertAdmin } = await import("./auth.server");
  return assertAdmin();
};
const ads = () => import("./ads.server");
type Plataforma = "GOOGLE" | "META";
const plataforma = (p: unknown): Plataforma => (p === "GOOGLE" ? "GOOGLE" : "META");

export const estadoAdsFn = createServerFn({ method: "GET" }).handler(async () => {
  await admin();
  const { configMarketing, mascarar } = await import("./marketing-config.server");
  const c = await configMarketing();
  return {
    ...(await (await ads()).estadoAds()),
    // Campos editáveis aqui (segredos mascarados)
    campos: {
      mkt_gads_customer_id: c.mkt_gads_customer_id,
      mkt_gads_login_customer_id: c.mkt_gads_login_customer_id,
      mkt_gads_dev_token: mascarar(c.mkt_gads_dev_token),
      mkt_meta_ad_account: c.mkt_meta_ad_account,
      mkt_meta_ads_token: mascarar(c.mkt_meta_ads_token),
    },
  };
});

export const salvarContasAdsFn = createServerFn({ method: "POST" })
  .validator((d: Record<string, string>) => {
    const ok = [
      "mkt_gads_customer_id",
      "mkt_gads_login_customer_id",
      "mkt_gads_dev_token",
      "mkt_meta_ad_account",
      "mkt_meta_ads_token",
    ];
    return Object.fromEntries(
      Object.entries(d ?? {})
        .filter(([k]) => ok.includes(k))
        .map(([k, v]) => [k, String(v ?? "").slice(0, 1000)]),
    );
  })
  .handler(async ({ data }) => {
    await admin();
    const { salvarConfigMarketing } = await import("./marketing-config.server");
    await salvarConfigMarketing(data);
    return { ok: true };
  });

export const relatorioAdsFn = createServerFn({ method: "GET" })
  .validator((d: { dias: number }) => ({
    dias: [7, 14, 30, 90].includes(Number(d?.dias)) ? Number(d.dias) : 30,
  }))
  .handler(async ({ data }) => {
    await admin();
    return (await ads()).relatorioAds(data.dias);
  });

export const sincronizarAdsFn = createServerFn({ method: "POST" }).handler(async () => {
  await admin();
  return (await ads()).sincronizarAds();
});

export const dashboardAdsFn = createServerFn({ method: "GET" })
  .validator((d: { dias: number }) => ({
    dias: [7, 14, 30, 90].includes(Number(d?.dias)) ? Number(d.dias) : 30,
  }))
  .handler(async ({ data }) => {
    await admin();
    return (await ads()).dashboardAds(data.dias);
  });

export const sugestoesCampanhaFn = createServerFn({ method: "GET" })
  .validator((d: { categoria?: string } | undefined) => ({
    categoria: String(d?.categoria ?? "").slice(0, 120),
  }))
  .handler(async ({ data }) => {
    await admin();
    return (await ads()).sugestoesCampanha(data.categoria);
  });

export const paginasMetaFn = createServerFn({ method: "GET" }).handler(async () => {
  await admin();
  return (await ads()).paginasMeta();
});

export const criarCampanhaMetaFn = createServerFn({ method: "POST" })
  .validator((d: any) => ({
    nome: String(d?.nome ?? "").slice(0, 120),
    pageId: String(d?.pageId ?? "")
      .replace(/[^\d]/g, "")
      .slice(0, 40),
    orcamentoDiario: Math.round(Number(d?.orcamentoDiario) * 100) / 100,
    url: String(d?.url ?? "").slice(0, 500),
    mensagem: String(d?.mensagem ?? "").slice(0, 500),
    titulo: String(d?.titulo ?? "").slice(0, 120),
    descricao: String(d?.descricao ?? "").slice(0, 200),
    imagem: String(d?.imagem ?? "").slice(0, 500),
  }))
  .handler(async ({ data }) => {
    const s = await admin();
    return (await ads()).criarCampanhaMeta(data, s.id);
  });

export const regrasAdsFn = createServerFn({ method: "GET" }).handler(async () => {
  await admin();
  return (await ads()).lerRegras();
});

export const salvarRegrasAdsFn = createServerFn({ method: "POST" })
  .validator((d: Record<string, unknown>) => d ?? {})
  .handler(async ({ data }) => {
    await admin();
    return (await ads()).salvarRegras(data as any);
  });

export const aplicarRegrasAdsFn = createServerFn({ method: "POST" }).handler(async () => {
  const s = await admin();
  return (await ads()).aplicarRegrasAds(true, s.id);
});

export const criarCampanhaFn = createServerFn({ method: "POST" })
  .validator((d: any) => {
    const lista = (x: unknown, n: number, len: number) =>
      Array.isArray(x)
        ? x
            .map((s) =>
              String(s ?? "")
                .slice(0, len)
                .trim(),
            )
            .filter(Boolean)
            .slice(0, n)
        : [];
    return {
      plataforma: plataforma(d?.plataforma),
      nome: String(d?.nome ?? "").slice(0, 120),
      orcamentoDiario: Math.round(Number(d?.orcamentoDiario) * 100) / 100,
      lance: (d?.lance === "cliques" ? "cliques" : "manual") as "manual" | "cliques",
      cpcMax:
        d?.cpcMax != null && d?.cpcMax !== "" ? Math.round(Number(d.cpcMax) * 100) / 100 : null,
      cidades: lista(d?.cidades, 30, 60),
      palavras: lista(d?.palavras, 100, 80),
      correspondencia: ["Ampla", "Frase", "Exata"].includes(d?.correspondencia)
        ? d.correspondencia
        : "Frase",
      titulos: lista(d?.titulos, 15, 30),
      descricoes: lista(d?.descricoes, 4, 90),
      url: String(d?.url ?? "").slice(0, 500),
    };
  })
  .handler(async ({ data }) => {
    const s = await admin();
    const { plataforma: p, ...resto } = data;
    return (await ads()).criarCampanha(p, resto, s.id);
  });

export const statusCampanhaFn = createServerFn({ method: "POST" })
  .validator((d: { plataforma: Plataforma; id: string; ativa: boolean }) => ({
    plataforma: plataforma(d?.plataforma),
    id: String(d?.id || "")
      .replace(/[^\w-]/g, "")
      .slice(0, 40),
    ativa: !!d?.ativa,
  }))
  .handler(async ({ data }) => {
    const s = await admin();
    await (await ads()).alterarStatus(data.plataforma, data.id, data.ativa, s.id);
    return { ok: true };
  });

export const orcamentoCampanhaFn = createServerFn({ method: "POST" })
  .validator(
    (d: { plataforma: Plataforma; id: string; valor: number; confirmarAlto?: boolean }) => ({
      plataforma: plataforma(d?.plataforma),
      id: String(d?.id || "")
        .replace(/[^\w-]/g, "")
        .slice(0, 40),
      valor: Math.round(Number(d?.valor) * 100) / 100,
      confirmarAlto: !!d?.confirmarAlto,
    }),
  )
  .handler(async ({ data }) => {
    const s = await admin();
    await (
      await ads()
    ).alterarOrcamento(data.plataforma, data.id, data.valor, s.id, data.confirmarAlto);
    return { ok: true };
  });

export const desconectarGoogleAdsFn = createServerFn({ method: "POST" }).handler(async () => {
  await admin();
  const { desconectarAds } = await import("./ads-google.server");
  await desconectarAds();
  return { ok: true };
});

const idItem = (v: unknown) =>
  String(v || "")
    .replace(/[^\w-]/g, "")
    .slice(0, 40);

export const detalheCampanhaFn = createServerFn({ method: "GET" })
  .validator((d: { plataforma: Plataforma; id: string; dias: number }) => ({
    plataforma: plataforma(d?.plataforma),
    id: idItem(d?.id),
    dias: [7, 14, 30, 90].includes(Number(d?.dias)) ? Number(d.dias) : 30,
  }))
  .handler(async ({ data }) => {
    await admin();
    return (await ads()).detalheCampanha(data.plataforma, data.id, data.dias);
  });

export const statusItemAdsFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      plataforma: Plataforma;
      tipo: "GRUPO" | "ANUNCIO" | "KEYWORD";
      grupoId: string;
      itemId: string;
      ativa: boolean;
      rotulo: string;
    }) => ({
      plataforma: plataforma(d?.plataforma),
      tipo: (["GRUPO", "ANUNCIO", "KEYWORD"].includes(d?.tipo) ? d.tipo : "GRUPO") as
        "GRUPO" | "ANUNCIO" | "KEYWORD",
      grupoId: idItem(d?.grupoId),
      itemId: idItem(d?.itemId),
      ativa: !!d?.ativa,
      rotulo: String(d?.rotulo ?? "").slice(0, 280),
    }),
  )
  .handler(async ({ data }) => {
    const s = await admin();
    await (
      await ads()
    ).alterarStatusItem(
      data.plataforma,
      data.tipo,
      data.grupoId,
      data.itemId,
      data.ativa,
      s.id,
      data.rotulo,
    );
    return { ok: true };
  });

export const lanceKeywordAdsFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      plataforma: Plataforma;
      grupoId: string;
      itemId: string;
      valor: number;
      rotulo: string;
    }) => ({
      plataforma: plataforma(d?.plataforma),
      grupoId: idItem(d?.grupoId),
      itemId: idItem(d?.itemId),
      valor: Math.round(Number(d?.valor) * 100) / 100,
      rotulo: String(d?.rotulo ?? "").slice(0, 280),
    }),
  )
  .handler(async ({ data }) => {
    const s = await admin();
    await (
      await ads()
    ).alterarLanceKeyword(
      data.plataforma,
      data.grupoId,
      data.itemId,
      data.valor,
      s.id,
      data.rotulo,
    );
    return { ok: true };
  });

export const negativaAdsFn = createServerFn({ method: "POST" })
  .validator(
    (d: { plataforma: Plataforma; campanhaId: string; texto: string; corresp: string }) => ({
      plataforma: plataforma(d?.plataforma),
      campanhaId: idItem(d?.campanhaId),
      texto: String(d?.texto ?? "").slice(0, 80),
      corresp: ["Exata", "Frase", "Ampla"].includes(d?.corresp) ? d.corresp : "Frase",
    }),
  )
  .handler(async ({ data }) => {
    const s = await admin();
    await (
      await ads()
    ).adicionarNegativa(data.plataforma, data.campanhaId, data.texto, data.corresp, s.id);
    return { ok: true };
  });
