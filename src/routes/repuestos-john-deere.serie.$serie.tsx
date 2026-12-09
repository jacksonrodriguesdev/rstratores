import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoJohnDeereFn } from "@/lib/john-deere";
import { seriePorSlug } from "@/lib/seo-john-deere";
import { PaginaJohnDeereSEO, ldJohnDeereSEO, type FacetJD } from "@/components/PaginaJohnDeereSEO";

// /repuestos-john-deere/serie/<serie>: SEO por série (linha) de trator John Deere.
export const Route = createFileRoute("/repuestos-john-deere/serie/$serie")({
  loader: async ({ params }) => {
    const serie = seriePorSlug(params.serie);
    if (!serie) throw notFound();
    return { serie, resumo: await resumoJohnDeereFn() };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { serie, resumo } = loaderData;
    const url = `${SITE_URL}/repuestos-john-deere/serie/${serie.slug}`;
    const titulo = `Repuestos John Deere ${serie.rotulo} en Uruguay | AGRO PARTS`;
    const desc = serie.resumen_es;
    const facet: FacetJD = { kind: "serie", serie };
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:url", content: url },
        { property: "og:title", content: titulo },
        { property: "og:description", content: desc },
      ],
      scripts: ldJohnDeereSEO(facet, url, resumo.total).map((ld) => ({
        type: "application/ld+json",
        children: JSON.stringify(ld),
      })),
    };
  },
  component: Pagina,
});

function Pagina() {
  const { serie, resumo } = Route.useLoaderData();
  return <PaginaJohnDeereSEO facet={{ kind: "serie", serie }} resumo={resumo} />;
}
