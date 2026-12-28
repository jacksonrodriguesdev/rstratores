// Mapa do site para o Google, dividido em partes (o Search Console mostra quantas de cada parte
// foram indexadas): /sitemap.xml é o índice; /sitemaps/paginas.xml tem as páginas principais e
// as páginas por marca/categoria; /sitemaps/pecas-N.xml tem as peças, 10 mil por arquivo.
// Cada página entra nas duas versões: espanhol (Uruguai, es-UY) e português (Sul do Brasil, pt-BR),
// cada uma apontando para a outra (xhtml:link hreflang). As páginas por local são de um país só:
// Uruguai em espanhol, RS/SC/PR em português (sem versão na outra língua).
import { SITE_URL } from "./site";
import { comPrefixo, HREFLANG } from "./idioma";

export const POR_ARQUIVO = 10_000;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Endereço completo de uma página (caminho interno, sem "/pt") no idioma pedido
const endereco = (caminho: string, idioma: "es" | "pt") =>
  `${SITE_URL}${comPrefixo(caminho, idioma)}`;
const url = (caminho: string, extra = "") => {
  const alternativos =
    `<xhtml:link rel="alternate" hreflang="${HREFLANG.es}" href="${esc(endereco(caminho, "es"))}"/>` +
    `<xhtml:link rel="alternate" hreflang="${HREFLANG.pt}" href="${esc(endereco(caminho, "pt"))}"/>` +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${esc(endereco(caminho, "es"))}"/>`;
  return (["es", "pt"] as const)
    .map((i) => `<url><loc>${esc(endereco(caminho, i))}</loc>${alternativos}${extra}</url>`)
    .join("\n");
};
// Página de uma língua só (local do Uruguai ou do Brasil)
const urlUnica = (caminho: string, idioma: "es" | "pt", extra = "") =>
  `<url><loc>${esc(endereco(caminho, idioma))}</loc>${extra}</url>`;
const urlset = (linhas: string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${linhas.join("\n")}\n</urlset>\n`;

let cache: { pecas: Array<{ sku: string; data: string }>; em: number } | null = null;
async function pecas() {
  if (cache && Date.now() - cache.em < 60 * 60 * 1000) return cache.pecas;
  const { prisma } = await import("./prisma");
  const rows = await prisma.agricolas.findMany({
    where: { duplicado_de: null, category_id: { not: null } },
    select: { sku: true, updated_at: true },
    orderBy: { sku: "asc" },
  });
  let lista = rows.map((r) => ({
    sku: r.sku.trim(),
    data: r.updated_at.toISOString().slice(0, 10),
  }));
  // Peças de caminhão (tabela products, linha CAMINHOES) quando a linha está ligada.
  const { linhaCaminhoesAtiva } = await import("./caminhoes.server");
  if (await linhaCaminhoesAtiva()) {
    const cam = await prisma.products.findMany({
      where: { linha: "CAMINHOES" },
      select: { sku: true, updated_at: true },
      orderBy: { sku: "asc" },
    });
    lista = lista.concat(
      cam.map((r) => ({ sku: r.sku.trim(), data: r.updated_at.toISOString().slice(0, 10) })),
    );
  }
  cache = { pecas: lista, em: Date.now() };
  return cache.pecas;
}

export async function indiceSitemap() {
  const n = Math.max(1, Math.ceil((await pecas()).length / POR_ARQUIVO));
  const hoje = new Date().toISOString().slice(0, 10);
  const arquivos = ["paginas.xml", ...Array.from({ length: n }, (_, i) => `pecas-${i + 1}.xml`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${arquivos
    .map((a) => `<sitemap><loc>${SITE_URL}/sitemaps/${a}</loc><lastmod>${hoje}</lastmod></sitemap>`)
    .join("\n")}\n</sitemapindex>\n`;
}

export async function sitemapParte(arquivo: string): Promise<string | null> {
  if (arquivo === "paginas.xml") {
    const { MARCAS_SEO, CATEGORIAS_SEO, MAQUINAS_SEO, PECAS_SEO } = await import("./seo-paginas");
    const { LOCAIS_SEO, idiomaDoLocal } = await import("./locais-seo");
    const { buscarSkus } = await import("./busca-catalogo.server");
    // Marca + categoria só quando tem peças (página vazia não vale a pena indexar)
    const combos: string[] = [];
    for (const m of MARCAS_SEO)
      for (const c of CATEGORIAS_SEO)
        if ((await buscarSkus({ marca: m.marca, categoria: c.categoria, vitrine: true })).length)
          combos.push(`/repuestos/${m.slug}/${c.slug}`);
    return urlset([
      url(`/`, "<changefreq>daily</changefreq><priority>1.0</priority>"),
      url(`/loja`, "<changefreq>daily</changefreq><priority>0.9</priority>"),
      url(`/repuestos`, "<changefreq>weekly</changefreq><priority>0.9</priority>"),
      ...MARCAS_SEO.map((m) =>
        url(`/repuestos/${m.slug}`, "<changefreq>weekly</changefreq><priority>0.9</priority>"),
      ),
      ...CATEGORIAS_SEO.map((c) =>
        url(`/repuestos/${c.slug}`, "<changefreq>weekly</changefreq><priority>0.8</priority>"),
      ),
      ...[...MAQUINAS_SEO, ...PECAS_SEO].map((c) =>
        url(`/repuestos/${c.slug}`, "<changefreq>weekly</changefreq><priority>0.9</priority>"),
      ),
      ...combos.map((u) => url(u, "<priority>0.7</priority>")),
      url(`/repuestos-agricolas`, "<changefreq>weekly</changefreq><priority>0.8</priority>"),
      ...LOCAIS_SEO.map((l) =>
        urlUnica(
          `/repuestos-agricolas/${l.slug}`,
          idiomaDoLocal(l),
          "<changefreq>weekly</changefreq><priority>0.7</priority>",
        ),
      ),
      // Cidades do RS, SC e PR geradas dos dados do IBGE (só em português)
      ...(await import("./municipios-sul.server"))
        .locaisGerados()
        .map((l) =>
          urlUnica(
            `/repuestos-agricolas/${l.slug}`,
            "pt",
            "<changefreq>monthly</changefreq><priority>0.6</priority>",
          ),
        ),
      // Linha de caminhões (espanhol), só quando a linha está ligada: hub, cidades, montadoras,
      // sistemas/grupos e frotas/modelos.
      ...((await (await import("./caminhoes.server")).linhaCaminhoesAtiva())
        ? await (async () => {
            const sc = await import("./seo-camiones");
            return [
              urlUnica(
                "/repuestos-camiones",
                "es",
                "<changefreq>weekly</changefreq><priority>0.9</priority>",
              ),
              ...sc.LOCAIS_CAMION.map((l) =>
                urlUnica(
                  `/repuestos-camiones/${l.slug}`,
                  "es",
                  "<changefreq>weekly</changefreq><priority>0.8</priority>",
                ),
              ),
              ...sc.MONTADORAS_CAMION.map((m) =>
                urlUnica(
                  `/repuestos-camiones/marca/${sc.slugMontadora(m.marca)}`,
                  "es",
                  "<changefreq>weekly</changefreq><priority>0.8</priority>",
                ),
              ),
              ...sc.GRUPOS_CAMION.map((g) =>
                urlUnica(
                  `/repuestos-camiones/sistema/${sc.slugGrupo(g.cat)}`,
                  "es",
                  "<changefreq>weekly</changefreq><priority>0.7</priority>",
                ),
              ),
              ...sc.FROTAS_CAMION.map((f) =>
                urlUnica(
                  `/repuestos-camiones/flota/${f.slug}`,
                  "es",
                  "<changefreq>weekly</changefreq><priority>0.6</priority>",
                ),
              ),
              urlUnica(
                "/repuestos-camiones/mantenimiento",
                "es",
                "<changefreq>monthly</changefreq><priority>0.7</priority>",
              ),
              ...(await import("./seo-camiones-guias")).MANTENIMIENTO_CAMION.map((g) =>
                urlUnica(
                  `/repuestos-camiones/mantenimiento/${g.slug}`,
                  "es",
                  "<changefreq>monthly</changefreq><priority>0.7</priority>",
                ),
              ),
            ];
          })()
        : []),
      // SEO por marca (bilíngue es Uruguai / pt RS): hub, séries, modelos, componentes e manutenção
      // de cada marca com hub próprio (John Deere, Massey, New Holland, Valtra, Case IH, Ford, Agrale).
      ...(await (async () => {
        const { MARCAS } = await import("./marcas");
        const linhas: string[] = [];
        for (const c of MARCAS) {
          const base = `/repuestos-${c.slug}`;
          linhas.push(url(base, "<changefreq>weekly</changefreq><priority>0.9</priority>"));
          for (const s of c.series)
            linhas.push(
              url(
                `${base}/serie/${s.slug}`,
                "<changefreq>weekly</changefreq><priority>0.8</priority>",
              ),
            );
          for (const s of c.sistemas)
            linhas.push(
              url(
                `${base}/componente/${s.slug}`,
                "<changefreq>weekly</changefreq><priority>0.8</priority>",
              ),
            );
          for (const m of c.modelos)
            linhas.push(
              url(
                `${base}/modelo/${m.slug}`,
                "<changefreq>weekly</changefreq><priority>0.7</priority>",
              ),
            );
          for (const a of c.mantenimiento)
            linhas.push(
              url(
                `${base}/mantenimiento/${a.slug}`,
                "<changefreq>monthly</changefreq><priority>0.7</priority>",
              ),
            );
          // Cidades da marca (faceta /$local) — só espanhol (Uruguai)
          for (const l of c.locais ?? [])
            linhas.push(
              urlUnica(
                `${base}/${l.slug}`,
                "es",
                "<changefreq>monthly</changefreq><priority>0.7</priority>",
              ),
            );
        }
        return linhas;
      })()),
      // Exportação ao Uruguai: pilar + máquina + máquina×cidade (só espanhol)
      ...(await (async () => {
        const { MAQUINAS_EXPORT, CIUDADES_EXPORT, TIPOS_PIEZA } = await import("./seo-exportacion");
        const linhas: string[] = [
          urlUnica("/exportacion", "es", "<changefreq>weekly</changefreq><priority>0.9</priority>"),
          urlUnica(
            "/exportacion/como-importar",
            "es",
            "<changefreq>monthly</changefreq><priority>0.8</priority>",
          ),
          urlUnica(
            "/exportacion/calculadora",
            "es",
            "<changefreq>monthly</changefreq><priority>0.7</priority>",
          ),
        ];
        for (const t of TIPOS_PIEZA)
          linhas.push(
            urlUnica(
              `/exportacion/repuestos/${t.slug}`,
              "es",
              "<changefreq>weekly</changefreq><priority>0.7</priority>",
            ),
          );
        for (const m of MAQUINAS_EXPORT) {
          linhas.push(
            urlUnica(
              `/exportacion/${m.slug}`,
              "es",
              "<changefreq>weekly</changefreq><priority>0.8</priority>",
            ),
          );
          for (const c of CIUDADES_EXPORT)
            linhas.push(
              urlUnica(
                `/exportacion/${m.slug}/${c.slug}`,
                "es",
                "<changefreq>weekly</changefreq><priority>0.7</priority>",
              ),
            );
        }
        return linhas;
      })()),
      // Marketplace de máquinas: hub, tipo, tipo×departamento, anúncios e lojas (espanhol)
      ...(await (async () => {
        const { conteoPorTipo, conteoPorDepartamento } = await import("./marketplace.server");
        const { TIPOS_SEO, DEPTOS_SEO } = await import("./seo-maquinas");
        const { prisma } = await import("./prisma");
        const linhas: string[] = [
          urlUnica("/maquinas", "es", "<changefreq>daily</changefreq><priority>0.8</priority>"),
        ];
        const porTipo = await conteoPorTipo();
        for (const t of TIPOS_SEO) {
          if (!(porTipo[t.id] > 0)) continue;
          linhas.push(
            urlUnica(
              `/maquinas/${t.slug}`,
              "es",
              "<changefreq>daily</changefreq><priority>0.7</priority>",
            ),
          );
          const porDep = await conteoPorDepartamento(t.id);
          for (const d of DEPTOS_SEO)
            if (porDep[d.nome] > 0)
              linhas.push(
                urlUnica(
                  `/maquinas/${t.slug}/${d.slug}`,
                  "es",
                  "<changefreq>weekly</changefreq><priority>0.6</priority>",
                ),
              );
        }
        const anuncios = await prisma.mkt_anuncio
          .findMany({
            where: { status: "ACTIVO", empresa: { is: { ativa: true } } },
            select: { id: true, updated_at: true },
            take: 5000,
          })
          .catch(() => []);
        for (const a of anuncios)
          linhas.push(
            urlUnica(
              `/maquina/${a.id}`,
              "es",
              `<lastmod>${a.updated_at.toISOString().slice(0, 10)}</lastmod><priority>0.6</priority>`,
            ),
          );
        const lojas = await prisma.mkt_empresa
          .findMany({
            where: { ativa: true },
            select: { handle: true, updated_at: true },
            take: 2000,
          })
          .catch(() => []);
        for (const l of lojas)
          linhas.push(
            urlUnica(
              `/m/${l.handle}`,
              "es",
              `<lastmod>${l.updated_at.toISOString().slice(0, 10)}</lastmod><priority>0.5</priority>`,
            ),
          );
        return linhas;
      })()),
      // Central do Clima: hub (bilíngue es/pt) + 1 página por cidade (UY em es, Brasil em pt).
      // changefreq=daily: a previsão muda todo dia, o Google deve recravar com frequência.
      url(`/clima`, "<changefreq>daily</changefreq><priority>0.8</priority>"),
      ...(await import("./clima-cidades")).CIDADES_CLIMA.map((c) =>
        urlUnica(
          `/clima/${c.slug}`,
          c.idioma,
          "<changefreq>daily</changefreq><priority>0.6</priority>",
        ),
      ),
      url(`/catalogos`, "<changefreq>weekly</changefreq><priority>0.7</priority>"),
      ...(await catalogosPublicos()).map((c) =>
        url(c.caminho, `<lastmod>${c.data}</lastmod><priority>0.7</priority>`),
      ),
      url(`/cotizar`, "<changefreq>weekly</changefreq><priority>0.7</priority>"),
      url(`/pedido-rapido`, "<priority>0.6</priority>"),
      url(`/ayuda`, "<priority>0.5</priority>"),
      // Guias técnicos
      url(`/guias`, "<changefreq>monthly</changefreq><priority>0.6</priority>"),
      ...(await import("./guias")).GUIAS.map((g) =>
        url(`/guias/${g.slug}`, "<changefreq>monthly</changefreq><priority>0.6</priority>"),
      ),
      // Campanha (endereço fixo o ano todo) e cupons
      url(`/black-friday`, "<changefreq>daily</changefreq><priority>0.8</priority>"),
      url(`/cupones`, "<changefreq>daily</changefreq><priority>0.6</priority>"),
    ]);
  }
  const m = arquivo.match(/^pecas-(\d+)\.xml$/);
  if (!m) return null;
  const i = Number(m[1]) - 1;
  const lista = (await pecas()).slice(i * POR_ARQUIVO, (i + 1) * POR_ARQUIVO);
  if (!lista.length) return null;
  return urlset(
    lista.map((p) => url(`/produto/${encodeURIComponent(p.sku)}`, `<lastmod>${p.data}</lastmod>`)),
  );
}

// Página pública de cada catálogo publicado (/catalogos/<titulo>-<id>)
async function catalogosPublicos() {
  const { prisma } = await import("./prisma");
  const { urlCatalogo } = await import("./catalogos");
  const rows = await prisma.catalogos
    .findMany({ where: { ativo: true }, select: { id: true, titulo: true, updated_at: true } })
    .catch(() => []);
  return rows.map((c) => ({
    caminho: urlCatalogo(c),
    data: c.updated_at.toISOString().slice(0, 10),
  }));
}

// Todas as URLs do mapa (para avisar o Bing pela IndexNow). desde: só peças/catálogos alterados depois
export async function urlsDoSite(desde?: Date): Promise<string[]> {
  if (desde) {
    const { prisma } = await import("./prisma");
    const pecasNovas = await prisma.agricolas.findMany({
      where: { duplicado_de: null, category_id: { not: null }, updated_at: { gt: desde } },
      select: { sku: true },
      take: 10_000,
    });
    const cats = await prisma.catalogos
      .findMany({
        where: { ativo: true, updated_at: { gt: desde } },
        select: { id: true, titulo: true },
      })
      .catch(() => []);
    const { urlCatalogo } = await import("./catalogos");
    return [
      ...pecasNovas.flatMap((p) => [
        endereco(`/produto/${encodeURIComponent(p.sku.trim())}`, "es"),
        endereco(`/produto/${encodeURIComponent(p.sku.trim())}`, "pt"),
      ]),
      ...cats.flatMap((c) => [endereco(urlCatalogo(c), "es"), endereco(urlCatalogo(c), "pt")]),
      ...(cats.length ? [endereco("/catalogos", "es"), endereco("/catalogos", "pt")] : []),
    ];
  }
  const paginas = await sitemapParte("paginas.xml");
  const locs = [...(paginas ?? "").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].replace(/&amp;/g, "&"),
  );
  return [
    ...locs,
    ...(await pecas()).flatMap((p) => [
      endereco(`/produto/${encodeURIComponent(p.sku)}`, "es"),
      endereco(`/produto/${encodeURIComponent(p.sku)}`, "pt"),
    ]),
  ];
}
