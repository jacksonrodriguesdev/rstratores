import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoJohnDeereFn } from "@/lib/john-deere";
import { mantenimientoPorSlug } from "@/lib/seo-john-deere";
import { PaginaJohnDeereSEO, ldJohnDeereSEO, type FacetJD } from "@/components/PaginaJohnDeereSEO";

// /repuestos-john-deere/mantenimiento/<tema>: artigo de manutenção John Deere.
export const Route = createFileRoute("/repuestos-john-deere/mantenimiento/$tema")({
  loader: async ({ params }) => {
    const art = mantenimientoPorSlug(params.tema);
    if (!art) throw notFound();
    return { art, resumo: await resumoJohnDeereFn() };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { art } = loaderData;
    const url = `${SITE_URL}/repuestos-john-deere/mantenimiento/${art.slug}`;
    const titulo = `${art.titulo_es} | AGRO PARTS`;
    const desc = art.resumen_es;
    const facet: FacetJD = { kind: "mantenimiento", art };
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:url", content: url },
        { property: "og:title", content: titulo },
        { property: "og:description", content: desc },
      ],
      scripts: ldJohnDeereSEO(facet, url, 0).map((ld) => ({
        type: "application/ld+json",
        children: JSON.stringify(ld),
      })),
    };
  },
  component: Pagina,
});

function Pagina() {
  const { art, resumo } = Route.useLoaderData();
  return <PaginaJohnDeereSEO facet={{ kind: "mantenimiento", art }} resumo={resumo} />;
}
