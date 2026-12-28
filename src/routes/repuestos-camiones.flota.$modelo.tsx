import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoCamionesFn, destaquesCamionesFn } from "@/lib/caminhoes";
import { frotaPorSlug } from "@/lib/seo-camiones";
import { PaginaCamionSEO, ldCamionSEO, type FacetCamion } from "@/components/PaginaCamionSEO";

// /repuestos-camiones/flota/<modelo>: SEO por modelo/frota de camião (espanhol).
export const Route = createFileRoute("/repuestos-camiones/flota/$modelo")({
  loader: async ({ params }) => {
    const frota = frotaPorSlug(params.modelo);
    if (!frota) throw notFound();
    const resumo = await resumoCamionesFn();
    if (!resumo.ativa) throw notFound();
    // Fitment: peças cujo nome/veículos compatíveis mencionam o modelo (busca por aplicação real).
    const destaques = await destaquesCamionesFn({
      data: { marca: frota.marca, q: frota.modelo },
    });
    return { frota, resumo, destaques };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { frota, resumo } = loaderData;
    const total = resumo.porMarca[frota.marca] ?? 0;
    const url = `${SITE_URL}/repuestos-camiones/flota/${frota.slug}`;
    const titulo = `Repuestos ${frota.rotuloMarca} ${frota.modelo} en Uruguay | AGRO PARTS`;
    const desc = `Repuestos para ${frota.rotuloMarca} ${frota.modelo}: motor, frenos, caja, embrague, suspensión, cabina y eléctrica. Con código y aplicación. Cotizá por WhatsApp. Envíos a todo Uruguay.`;
    const facet: FacetCamion = { kind: "frota", frota };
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
  const { frota, resumo, destaques } = Route.useLoaderData();
  return <PaginaCamionSEO facet={{ kind: "frota", frota }} resumo={resumo} destaques={destaques} />;
}
