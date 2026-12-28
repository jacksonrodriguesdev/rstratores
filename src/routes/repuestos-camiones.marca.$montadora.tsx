import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoCamionesFn, destaquesCamionesFn } from "@/lib/caminhoes";
import { montadoraPorSlug, slugMontadora } from "@/lib/seo-camiones";
import { PaginaCamionSEO, ldCamionSEO, type FacetCamion } from "@/components/PaginaCamionSEO";

// /repuestos-camiones/marca/<montadora>: SEO por montadora de camião (espanhol).
export const Route = createFileRoute("/repuestos-camiones/marca/$montadora")({
  loader: async ({ params }) => {
    const m = montadoraPorSlug(params.montadora);
    if (!m) throw notFound();
    const resumo = await resumoCamionesFn();
    if (!resumo.ativa) throw notFound();
    const destaques = await destaquesCamionesFn({ data: { marca: m.marca } });
    return { m, resumo, destaques };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { m, resumo } = loaderData;
    const total = resumo.porMarca[m.marca] ?? 0;
    const url = `${SITE_URL}/repuestos-camiones/marca/${slugMontadora(m.marca)}`;
    const titulo = `Repuestos para camiones ${m.rotulo} en Uruguay | AGRO PARTS`;
    const desc = `${total.toLocaleString("es-UY")} repuestos ${m.rotulo} para camión: motor, frenos, caja de cambios, embrague, suspensión, cabina y eléctrica. Con código y aplicación. Envíos a todo Uruguay.`;
    const facet: FacetCamion = { kind: "marca", marca: m.marca, rotulo: m.rotulo };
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
  const { m, resumo, destaques } = Route.useLoaderData();
  return (
    <PaginaCamionSEO
      facet={{ kind: "marca", marca: m.marca, rotulo: m.rotulo }}
      resumo={resumo}
      destaques={destaques}
    />
  );
}
