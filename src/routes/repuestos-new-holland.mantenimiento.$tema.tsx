import { createFileRoute, notFound } from "@tanstack/react-router";
import { NEW_HOLLAND as cfg } from "@/lib/marcas/new-holland";
import { resumoMarcaFn, acharMant, headMarca } from "@/lib/marca-seo";
import { cabecalhoSEO } from "@/lib/seo-estandar";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-new-holland/mantenimiento/$tema")({
  loader: async ({ params }) => {
    const art = acharMant(cfg, params.tema);
    if (!art) throw notFound();
    return { resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }), art };
  },
  head: ({ loaderData }) =>
    loaderData
      ? cabecalhoSEO(headMarca(cfg, { kind: "mant", art: loaderData.art }, loaderData.resumo))
      : {},
  component: Pagina,
});

function Pagina() {
  const { resumo, art } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "mant", art }} resumo={resumo} />;
}
