import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoJohnDeereFn } from "@/lib/john-deere";
import { modeloPorSlug } from "@/lib/seo-john-deere";
import { PaginaJohnDeereSEO, ldJohnDeereSEO, type FacetJD } from "@/components/PaginaJohnDeereSEO";

// /repuestos-john-deere/modelo/<modelo>: SEO por modelo de trator John Deere.
export const Route = createFileRoute("/repuestos-john-deere/modelo/$modelo")({
  loader: async ({ params }) => {
    const modelo = modeloPorSlug(params.modelo);
    if (!modelo) throw notFound();
    return { modelo, resumo: await resumoJohnDeereFn() };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { modelo, resumo } = loaderData;
    const url = `${SITE_URL}/repuestos-john-deere/modelo/${modelo.slug}`;
    const titulo = `Repuestos John Deere ${modelo.modelo} en Uruguay | AGRO PARTS`;
    const desc = `Repuestos para el tractor John Deere ${modelo.modelo}${modelo.hp ? ` (${modelo.hp})` : ""}: motor, transmisión, tracción, hidráulica, frenos, embrague y filtros con código original. Cotizá por WhatsApp. Envíos a todo Uruguay.`;
    const facet: FacetJD = { kind: "modelo", modelo };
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
  const { modelo, resumo } = Route.useLoaderData();
  return <PaginaJohnDeereSEO facet={{ kind: "modelo", modelo }} resumo={resumo} />;
}
