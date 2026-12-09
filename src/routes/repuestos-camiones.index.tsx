import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoCamionesFn } from "@/lib/caminhoes";
import { PaginaCamionSEO, ldCamionSEO, type FacetCamion } from "@/components/PaginaCamionSEO";

// /repuestos-camiones: hub da linha de caminhões (espanhol). Só existe com a linha ligada.
export const Route = createFileRoute("/repuestos-camiones/")({
  loader: async () => {
    const resumo = await resumoCamionesFn();
    if (!resumo.ativa) throw notFound();
    return { resumo };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const total = loaderData.resumo.total;
    const url = `${SITE_URL}/repuestos-camiones`;
    const titulo = "Repuestos para camiones en Uruguay — multimarca | AGRO PARTS";
    const desc = `Más de ${total.toLocaleString("es-UY")} repuestos para camiones Mercedes-Benz, Scania, Volvo, Volkswagen, MAN, Iveco, Ford y DAF. Motor, frenos, caja, cabina y eléctrica. Envíos a todo Uruguay.`;
    const facet: FacetCamion = { kind: "hub" };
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
  const { resumo } = Route.useLoaderData();
  return <PaginaCamionSEO facet={{ kind: "hub" }} resumo={resumo} />;
}
