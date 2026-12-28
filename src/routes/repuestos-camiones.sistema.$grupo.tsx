import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoCamionesFn, destaquesCamionesFn } from "@/lib/caminhoes";
import { grupoPorSlug, slugGrupo } from "@/lib/seo-camiones";
import { PaginaCamionSEO, ldCamionSEO, type FacetCamion } from "@/components/PaginaCamionSEO";

// /repuestos-camiones/sistema/<grupo>: SEO por sistema/grupo de peça de camião (espanhol).
export const Route = createFileRoute("/repuestos-camiones/sistema/$grupo")({
  loader: async ({ params }) => {
    const g = grupoPorSlug(params.grupo);
    if (!g) throw notFound();
    const resumo = await resumoCamionesFn();
    if (!resumo.ativa) throw notFound();
    const destaques = await destaquesCamionesFn({ data: { categoria: g.cat } });
    return { g, resumo, destaques };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { g, resumo } = loaderData;
    const total = resumo.porCategoria[g.cat] ?? 0;
    const url = `${SITE_URL}/repuestos-camiones/sistema/${slugGrupo(g.cat)}`;
    const titulo = `${g.es} para camiones en Uruguay | AGRO PARTS`;
    const desc = `${total.toLocaleString("es-UY")} repuestos de ${g.es.toLowerCase()} para camiones Mercedes-Benz, Scania, Volvo, VW, MAN, Iveco, Ford y DAF. Con código y aplicación. Envíos a todo Uruguay.`;
    const facet: FacetCamion = { kind: "grupo", cat: g.cat, es: g.es };
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:url", content: url },
        { property: "og:title", content: titulo },
        { property: "og:description", content: desc },
      ],
      scripts: ldCamionSEO(facet, url, total).map((ld) => ({
        type: "application/ld+json",
        children: JSON.stringify(ld),
      })),
    };
  },
  component: Pagina,
});

function Pagina() {
  const { g, resumo, destaques } = Route.useLoaderData();
  return (
    <PaginaCamionSEO
      facet={{ kind: "grupo", cat: g.cat, es: g.es }}
      resumo={resumo}
      destaques={destaques}
    />
  );
}
