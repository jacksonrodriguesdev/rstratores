import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoJohnDeereFn } from "@/lib/john-deere";
import { sistemaPorSlug, contarSistema } from "@/lib/seo-john-deere";
import { PaginaJohnDeereSEO, ldJohnDeereSEO, type FacetJD } from "@/components/PaginaJohnDeereSEO";

// /repuestos-john-deere/componente/<sistema>: SEO por componente/sistema John Deere.
export const Route = createFileRoute("/repuestos-john-deere/componente/$sistema")({
  loader: async ({ params }) => {
    const sistema = sistemaPorSlug(params.sistema);
    if (!sistema) throw notFound();
    return { sistema, resumo: await resumoJohnDeereFn() };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { sistema, resumo } = loaderData;
    const total = contarSistema(sistema, resumo.porCategoria);
    const url = `${SITE_URL}/repuestos-john-deere/componente/${sistema.slug}`;
    const titulo = `${sistema.es} John Deere en Uruguay | AGRO PARTS`;
    const desc = sistema.resumen_es;
    const facet: FacetJD = { kind: "sistema", sistema };
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:url", content: url },
        { property: "og:title", content: titulo },
        { property: "og:description", content: desc },
      ],
      scripts: ldJohnDeereSEO(facet, url, total).map((ld) => ({
        type: "application/ld+json",
        children: JSON.stringify(ld),
      })),
    };
  },
  component: Pagina,
});

function Pagina() {
  const { sistema, resumo } = Route.useLoaderData();
  return <PaginaJohnDeereSEO facet={{ kind: "sistema", sistema }} resumo={resumo} />;
}
