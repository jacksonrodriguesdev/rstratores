import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoJohnDeereFn } from "@/lib/john-deere";
import { PaginaJohnDeereSEO, ldJohnDeereSEO, type FacetJD } from "@/components/PaginaJohnDeereSEO";

// /repuestos-john-deere: hub de SEO de tratores John Deere (espanhol, foco Uruguai).
export const Route = createFileRoute("/repuestos-john-deere/")({
  loader: async () => ({ resumo: await resumoJohnDeereFn() }),
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const total = loaderData.resumo.total;
    const url = `${SITE_URL}/repuestos-john-deere`;
    const titulo = "Repuestos John Deere en Uruguay — toda la línea | AGRO PARTS";
    const desc = `Más de ${total.toLocaleString("es-UY")} repuestos John Deere con código original: motor PowerTech, transmisión, tracción, hidráulica, frenos, filtros. Series 4000, 5E, 6000/6J, 6M, 7000, 8R y 9R. Envíos a todo Uruguay.`;
    const facet: FacetJD = { kind: "hub" };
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
  const { resumo } = Route.useLoaderData();
  return <PaginaJohnDeereSEO facet={{ kind: "hub" }} resumo={resumo} />;
}
