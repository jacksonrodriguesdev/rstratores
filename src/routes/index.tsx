import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import type { Banner } from "@/lib/banners";
import { useState, useEffect, Fragment } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { useSegment } from "@/components/SegmentContext";
import { AUTOMOTIVA_ATIVA } from "@/lib/linhas";
import { WelcomePortal } from "@/components/WelcomePortal";
import {
  HeroSliderBlock,
  CategoryGridBlock,
  ProductsCarouselBlock,
  ProductsGridBlock,
  PromoStripBlock,
  FeaturesStripBlock,
  BrandsCarouselBlock,
  BuscaCodigoBlock,
  PromoBannersDuplosBlock,
  CarouselMontadorasBlock,
  DepoimentosBlock,
  EnvioDacBlock,
  NewsletterInstagramBlock,
  ParaVoceBlock,
} from "@/components/homepage-blocks";
import { CatalogosCtaBlock } from "@/components/home/CatalogosCta";
import { CotizacionDistribuidorBlock } from "@/components/CotizacionDistribuidor";
import type { HomepageBlock } from "@/lib/homepage";
import { tituloEs } from "@/lib/pecas-es";
import { linksIdioma, tr, useT, type Idioma } from "@/lib/idioma";
import { SITE_URL } from "@/lib/site";
import { PHONE } from "@/lib/whatsapp";
import { ehLarguraTotal, temH1, tipoNovo } from "@/lib/blocos-home";
import { BlocoNovo } from "@/components/home/BlocosNovos";
import { ProductRail } from "@/components/home/ProductRail";
import { listProducts } from "@/lib/products";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { listActiveBanners } from "@/lib/banners";
import { BannersDisplay } from "@/components/banners/BannersDisplay";
import { HeroCampanhaHome } from "@/components/campanha/Campanha";
import { guiaInicio, ldPerguntas } from "@/lib/seo-guias";
import { GuiaSeoBloco, linksBuscasPrincipais, PerguntasBloco } from "@/components/GuiaSeo";
import { AvisoCaminhoes, VitrineCaminhoes } from "@/components/home/CaminhoesHome";

// Dados estruturados da loja: nome, logo, contato e a caixa de busca nos resultados do Google
// Loja online, sem atendimento ao público em endereço fixo. Cada versão fala do seu país:
// espanhol = Uruguai (Chuy); português = Sul do Brasil (RS, SC e PR, empresa brasileira).
const lojaLd = (idioma: Idioma) => ({
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  name: "AGRO PARTS",
  url: idioma === "pt" ? `${SITE_URL}/pt` : SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/icon-512.png`,
  telephone: `+${PHONE}`,
  email: "comercialrsautoparts@gmail.com",
  ...(idioma === "pt"
    ? {
        description:
          "Distribuidora de peças agrícolas no Rio Grande do Sul: peças para tratores e colheitadeiras com envio para RS, SC e PR por Correios ou transportadora, com nota fiscal.",
        areaServed: ["Rio Grande do Sul", "Santa Catarina", "Paraná"].map((name) => ({
          "@type": "State",
          name,
          containedInPlace: { "@type": "Country", name: "Brasil" },
        })),
      }
    : {
        description:
          "Repuestos para tractores y maquinaria agrícola con código original y atención por WhatsApp.",
        areaServed: { "@type": "Country", name: "Uruguay" },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Chuy",
          addressRegion: "Rocha",
          addressCountry: "UY",
        },
      }),
});
const siteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "AGRO PARTS",
  url: SITE_URL,
  inLanguage: "es-UY",
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/loja?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export const Route = createFileRoute("/")({
  head: ({ match, loaderData }) => {
    const idioma: Idioma = match.context?.idioma ?? "es";
    const b0 = loaderData?.hero?.[0];
    const u = (p: string) => (p.startsWith("http") || p.startsWith("/") ? p : `/uploads/${p}`);
    const preloadBanner = b0
      ? b0.image_path_mobile
        ? [
            {
              rel: "preload",
              as: "image",
              href: u(b0.image_path_mobile),
              media: "(max-width: 767px)",
              fetchPriority: "high" as const,
            },
            {
              rel: "preload",
              as: "image",
              href: u(b0.image_path),
              media: "(min-width: 768px)",
              fetchPriority: "high" as const,
            },
          ]
        : [{ rel: "preload", as: "image", href: u(b0.image_path), fetchPriority: "high" as const }]
      : [];
    const t = (es: string, pt: string) => tr(idioma, es, pt);
    const titulo = t(
      "AGRO PARTS — Repuestos para tractores en Uruguay",
      // Buscas reais do Google no RS: "peças agrícolas rs", "distribuidora de peças agrícolas rio grande do sul"
      "Peças agrícolas e para tratores no RS | AGRO PARTS",
    );
    return {
      meta: [
        { title: titulo },
        {
          name: "description",
          content: t(
            "Más de 49.000 repuestos para tractores y cosechadoras Massey Ferguson, Valtra, John Deere, New Holland y Case IH. Cotizá por WhatsApp.",
            "Distribuidora de peças agrícolas no RS: mais de 49 mil peças para Massey Ferguson, Valtra, John Deere e New Holland. Nota fiscal e envio para RS, SC e PR.",
          ),
        },
        { property: "og:title", content: titulo },
        {
          property: "og:description",
          content: t(
            "Más de 49.000 repuestos para tractores y cosechadoras. Cotizá por WhatsApp.",
            "Mais de 49.000 peças para tratores e colheitadeiras. Envio para todo o Sul do Brasil. Orçamento pelo WhatsApp.",
          ),
        },
      ],
      links: [...linksIdioma("/", idioma), ...preloadBanner],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(lojaLd(idioma)) },
        {
          type: "application/ld+json",
          children: JSON.stringify({ ...siteLd, inLanguage: idioma === "pt" ? "pt-BR" : "es-UY" }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify(ldPerguntas(guiaInicio(idioma).perguntas)),
        },
      ],
    };
  },
  // Blocos e banners do topo vêm do servidor: o banner já sai no HTML (é a maior imagem da página)
  loader: async () => {
    const banners = await import("@/lib/banners");
    // Interruptor da home: montada pelo CMS novo ou pelo Construtor antigo.
    const homeCms = await import("@/lib/banners/banners")
      .then((m) => m.getHomeCmsAtivo())
      .catch(() => false);
    const [blocos, heroDiesel, heroAgricola] = await Promise.all([
      import("@/lib/homepage").then((m) => m.listHomepageBlocks()),
      banners.listActiveBanners("hero", "DIESEL").catch(() => [] as Banner[]),
      banners.listActiveBanners("hero", "AGRICOLA").catch(() => [] as Banner[]),
    ]);
    // Slider principal da linha nova (injeção). Sem banners Diesel ainda, mostra os agrícolas.
    const hero = heroDiesel.length ? heroDiesel : heroAgricola;
    return { blocos, hero, homeCms };
  },
  component: HomePage,
});

function Bloco({
  block,
  heroInicial,
  prioridade,
}: {
  block: HomepageBlock;
  heroInicial?: Banner[];
  prioridade?: boolean;
}) {
  const { config } = block;
  const { idioma } = useT();
  // Título do bloco: cadastrado em português no admin; em espanhol é traduzido pelo glossário
  const title = idioma === "pt" ? block.title : tituloEs(block.title);
  switch (block.type) {
    case "HERO_SLIDER":
      return <HeroSliderBlock config={config} title={title} iniciais={heroInicial} />;
    case "CATEGORY_GRID":
      return <CategoryGridBlock config={config} title={title} />;
    case "PRODUCTS_CAROUSEL":
      return <ProductsCarouselBlock title={title} config={config} />;
    case "PRODUCTS_GRID":
      return <ProductsGridBlock title={title} config={config} />;
    case "PROMO_STRIP":
      return <PromoStripBlock title={title} config={config} />;
    case "FEATURES_STRIP":
      return <FeaturesStripBlock config={config} />;
    case "BRANDS_CAROUSEL":
      return <BrandsCarouselBlock config={config} />;
    case "BUSCA_CODIGO":
      return <BuscaCodigoBlock config={config} />;
    case "PROMO_BANNERS_DUPLOS":
      return <PromoBannersDuplosBlock config={config} />;
    case "CAROUSEL_MONTADORAS":
      return <CarouselMontadorasBlock config={config} />;
    case "DEPOIMENTOS":
      return <DepoimentosBlock config={config} title={title} />;
    case "NEWSLETTER_INSTAGRAM":
      return <NewsletterInstagramBlock config={config} />;
    case "ENVIO_DAC":
      return <EnvioDacBlock config={config} />;
    case "CATALOGOS_CTA":
      return <CatalogosCtaBlock />;
    case "COTIZACION":
      return <CotizacionDistribuidorBlock />;
    default:
      // Componentes do Construtor da Home (src/lib/blocos-home.ts)
      return tipoNovo(block.type) ? (
        <BlocoNovo tipo={block.type} config={config} prioridade={prioridade} />
      ) : null;
  }
}

function HomePage() {
  const { setSegment } = useSegment();
  const [showPortal, setShowPortal] = useState(false);

  useEffect(() => {
    // Portal de escolha de linha só faz sentido com a linha automotiva ligada.
    if (AUTOMOTIVA_ATIVA && !localStorage.getItem("store_segment")) setShowPortal(true);
  }, []);

  // Os blocos vêm prontos do servidor (loader): a página já nasce com a estrutura certa,
  // sem os retângulos provisórios que depois "pulavam" ao trocar pelo conteúdo.
  const { blocos: iniciais, hero: heroInicial, homeCms } = Route.useLoaderData();
  const { t, idioma, href } = useT();
  const { data: blocks = [], isLoading } = useQuery({
    queryKey: ["homepage_blocks"],
    queryFn: () => import("@/lib/homepage").then((m) => m.listHomepageBlocks()),
    initialData: iniciais,
    staleTime: 60 * 1000,
  });
  const ativos = blocks.filter((b) => b.active);
  // Blocos de largura total (banner, heróis, fitas) ocupam a tela toda; os demais ficam no
  // container, sobre fundo cinza. A ordem é a do Construtor da Home, e os de largura total
  // podem ficar entre os outros (a página é dividida em trechos).
  const resto = ativos.filter((b) => !ehLarguraTotal(b.type));
  const trechos: Array<{ total: HomepageBlock } | { grupo: HomepageBlock[] }> = [];
  for (const b of ativos) {
    if (ehLarguraTotal(b.type)) trechos.push({ total: b });
    else {
      const ultimo = trechos[trechos.length - 1];
      if (ultimo && "grupo" in ultimo) ultimo.grupo.push(b);
      else trechos.push({ grupo: [b] });
    }
  }
  const primeiroId = ativos[0]?.id;
  // Chamada dos catálogos: se o admin não colocou o bloco no CMS, entra sozinha depois do 2º bloco
  const ctaNoCms = blocks.some((b) => b.type === "CATALOGOS_CTA");
  const posCta = ctaNoCms ? -1 : Math.min(1, resto.length - 1);
  // "Somos distribuidores… hacé tu cotización": sem bloco no CMS, entra depois do 4º bloco (ou no fim)
  const posCotizacao = blocks.some((b) => b.type === "COTIZACION")
    ? -1
    : Math.min(3, resto.length - 1);

  return (
    <div className="min-h-screen bg-zinc-100">
      {showPortal && (
        <WelcomePortal
          onSelect={(s) => {
            setSegment(s);
            setShowPortal(false);
          }}
        />
      )}
      <SiteHeader />

      <main>
        {/* Um H1 só: o fixo sai quando um hero do Construtor foi marcado como título principal.
            Com a home pelo CMS, o H1 fixo sempre entra (os banners do CMS não trazem H1). */}
        {(homeCms || !temH1(blocks)) && (
          <h1 className="sr-only">
            {t(
              "Repuestos para tractores y maquinaria agrícola en Uruguay",
              "Distribuidora de peças agrícolas e peças para tratores no Rio Grande do Sul",
            )}
          </h1>
        )}
        {/* Campanha no ar (Black Friday…): hero no topo, se a campanha pediu e não está no Construtor */}
        {!ativos.some((b) => b.type === "CAMPANHA_CONTAGEM") && <HeroCampanhaHome />}
        {/* Interruptor: home montada pelo CMS novo (BannersDisplay) em vez do Construtor antigo.
            Evita conflito — quando o CMS está ligado, os blocos do Construtor não são renderizados. */}
        {homeCms && <HomeCmsBanners idioma={idioma} />}
        {!homeCms && (isLoading || ativos.length === 0) && (
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-3 pb-8 pt-1 md:gap-5 md:px-4 md:pt-4">
            {isLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-56 animate-pulse rounded-2xl bg-white/70" />
              ))}

            {!isLoading && ativos.length === 0 && (
              <div className="rounded-2xl bg-white py-16 text-center">
                <p className="mb-4 text-muted-foreground">
                  {t(
                    "Estamos preparando la página de inicio.",
                    "Estamos preparando a página inicial.",
                  )}
                </p>
                <Button asChild>
                  <Link to="/loja">{t("Ver catálogo", "Ver catálogo")}</Link>
                </Button>
              </div>
            )}
          </div>
        )}

        {!homeCms &&
          trechos.map((trecho, n) => (
            <Fragment key={"total" in trecho ? `t${trecho.total.id}` : `g${trecho.grupo[0].id}`}>
              {"total" in trecho ? (
                <div className={n > 0 ? "mt-3 md:mt-5" : undefined}>
                  <Bloco
                    block={trecho.total}
                    heroInicial={heroInicial}
                    prioridade={trecho.total.id === primeiroId}
                  />
                </div>
              ) : (
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-3 pb-8 pt-1 md:gap-5 md:px-4 md:pt-4">
                  {trecho.grupo.map((b) => {
                    const i = resto.indexOf(b);
                    return (
                      <Fragment key={b.id}>
                        <Bloco block={b} prioridade={b.id === primeiroId} />
                        {/* Logo depois do primeiro bloco: quem volta ao site vê o que já estava olhando */}
                        {i === 0 && <ParaVoceBlock />}
                        {i === posCta && <CatalogosCtaBlock />}
                        {i === posCotizacao && <CotizacionDistribuidorBlock />}
                      </Fragment>
                    );
                  })}
                </div>
              )}
              {/* Anúncios logo abaixo do carrossel principal (primeiro bloco = hero). */}
              {n === 0 && <AnuncioSlider />}
            </Fragment>
          ))}

        <VitrineColheitadeiras />

        <VitrineDiesel />

        <AvisoCaminhoes />

        <VitrineCaminhoes />

        <ConviteImportacao />

        {/* Texto para o Google: "repuestos para tractores en Uruguay" (espanhol) ou "peças para
            trator RS, SC e PR" (português), e links para as outras buscas */}
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:py-12">
          <GuiaSeoBloco
            guia={guiaInicio(idioma)}
            links={linksBuscasPrincipais(idioma).map((l) => ({ ...l, href: href(l.href) }))}
          />
          <PerguntasBloco
            titulo={t("Preguntas frecuentes", "Perguntas frequentes")}
            perguntas={guiaInicio(idioma).perguntas}
          />
        </div>
      </main>
    </div>
  );
}

// Faixa de convite à importação (revendas do Uruguai): leva à área de exportação /empresas.
function ConviteImportacao() {
  const { t } = useT();
  return (
    <section className="mx-auto max-w-7xl px-3 py-6 md:px-4 md:py-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 px-6 py-8 text-white md:px-10 md:py-10">
        <div className="relative z-10 flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              {t("¿Sos revendedor en Uruguay?", "Você é revenda no Uruguai?")}
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight md:text-3xl">
              {t(
                "Importá repuestos directo desde Brasil — grandes y pequeñas cantidades",
                "Importe peças direto do Brasil — grandes e pequenas quantidades",
              )}
            </h2>
            <p className="mt-2 text-slate-300">
              {t(
                "Precios de distribuidor, origen Mercosur (0% de arancel), flete e impuestos calculados y despacho a todo Uruguay.",
                "Preço de distribuidor, origem Mercosul (0% de imposto), frete e impostos calculados e despacho para todo o Uruguai.",
              )}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Link
              to="/empresas"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              {t("Conocé nuestra exportación", "Conheça nossa exportação")}
            </Link>
            <Link
              to="/empresas/registro"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 px-6 font-semibold text-white hover:bg-white/10"
            >
              {t("Registrar mi empresa", "Cadastrar empresa")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// Home montada pelo CMS novo (quando o interruptor está ligado em /admin/cms). Os banners
// publicados na página "home" são compostos pelo servidor (filtro por país/idioma) e
// renderizados pelo despachante. idioma = es (Uruguai) ou pt (Brasil/RS).
function HomeCmsBanners({ idioma }: { idioma: Idioma }) {
  const { data: banners = [] } = useQuery({
    queryKey: ["cms-home", idioma],
    queryFn: () =>
      import("@/lib/banners/banners").then((m) =>
        m.composePage({ data: { page: "home", idioma } }),
      ),
    staleTime: 60 * 1000,
  });
  return <BannersDisplay banners={banners} idioma={idioma} padded={false} />;
}

// Carrossel de anúncios logo abaixo do hero. Banners do tipo "anuncio" (gerenciados em
// Admin → Banners), largura total, com link direto a um produto. Vários viram slider.
// Some sozinho se não houver nenhum ativo.
function AnuncioSlider() {
  const { data: banners = [] } = useQuery({
    queryKey: ["banners-anuncio"],
    queryFn: () => listActiveBanners("anuncio"),
    staleTime: 5 * 60 * 1000,
  });
  if (!banners.length) return null;
  return (
    <section className="mt-3 md:mt-5">
      <HeroCarousel banners={banners} variante="anuncio" />
    </section>
  );
}

// Primeiro carrossel de produtos da home: peças de colheitadeira (categoria "Colheitadeiras",
// linha agrícola). Aparece só quando há produtos nessa categoria; some sozinha se não houver.
function VitrineColheitadeiras() {
  const { t, href } = useT();
  const { data, isLoading } = useQuery({
    queryKey: ["home-vitrine-colheitadeiras"],
    queryFn: () =>
      listProducts({
        linha: "AGRICOLA",
        categoria: "Colheitadeiras",
        hasImage: true,
        vitrine: true,
        pageSize: 12,
      }),
    staleTime: 5 * 60 * 1000,
  });
  const rows = ((data as any)?.rows ?? []) as any[];
  if (!isLoading && !rows.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-3 pt-6 md:px-4 md:pt-8">
      <div className="mb-1 flex items-end justify-between gap-2">
        <h2 className="text-lg font-bold md:text-2xl">
          {t("Repuestos para cosechadoras", "Peças para colheitadeiras")}
        </h2>
        <a
          href={href("/loja?categoria=Colheitadeiras")}
          className="shrink-0 text-sm font-semibold text-primary"
        >
          {t("Ver todo →", "Ver tudo →")}
        </a>
      </div>
      <p className="mb-3 text-sm text-muted-foreground">
        {t(
          "Plataforma, molinete, zarandas y piezas de cosechadora John Deere, New Holland, Case y Massey.",
          "Plataforma, molinete, peneiras e peças de colheitadeira John Deere, New Holland, Case e Massey.",
        )}
      </p>
      <ProductRail products={rows} loading={isLoading} />
    </section>
  );
}

// Vitrine da linha nova (injeção diesel): bombas injetoras, bicos e peças. Aparece na home só
// quando há produtos na linha DIESEL; some sozinha se não houver.
function VitrineDiesel() {
  const { t, href } = useT();
  const { data, isLoading } = useQuery({
    queryKey: ["home-vitrine-diesel"],
    queryFn: () => listProducts({ linha: "DIESEL", pageSize: 12 }),
    staleTime: 5 * 60 * 1000,
  });
  const rows = ((data as any)?.rows ?? []) as any[];
  if (!isLoading && !rows.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-3 pt-6 md:px-4 md:pt-8">
      <div className="mb-1 flex items-end justify-between gap-2">
        <h2 className="text-lg font-bold md:text-2xl">
          {t("Nueva línea · Inyección Diesel", "Nova linha · Injeção Diesel")}
        </h2>
        <a
          href={href("/loja?linha=DIESEL")}
          className="shrink-0 text-sm font-semibold text-primary"
        >
          {t("Ver todo →", "Ver tudo →")}
        </a>
      </div>
      <p className="mb-3 text-sm text-muted-foreground">
        {t(
          "Bombas inyectoras, inyectores y repuestos de inyección para tu tractor.",
          "Bombas injetoras, bicos e peças de injeção para o seu trator.",
        )}
      </p>
      <ProductRail products={rows} loading={isLoading} />
    </section>
  );
}
