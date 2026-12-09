import { createFileRoute, notFound } from "@tanstack/react-router";
import { JOHN_DEERE as cfg } from "@/lib/marcas/john-deere";
import { resumoMarcaFn, acharSerie, headMarca } from "@/lib/marca-seo";
import { cabecalhoSEO } from "@/lib/seo-estandar";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-john-deere/serie/$serie")({
  loader: async ({ params }) => {
    const serie = acharSerie(cfg, params.serie);
    if (!serie) throw notFound();
    return { resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }), serie };
  },
  head: ({ loaderData }) =>
    loaderData
      ? cabecalhoSEO(headMarca(cfg, { kind: "serie", serie: loaderData.serie }, loaderData.resumo))
      : {},
  component: Pagina,
});

function Pagina() {
  const { resumo, serie } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "serie", serie }} resumo={resumo} />;
}
