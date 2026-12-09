import { createFileRoute, notFound } from "@tanstack/react-router";
import { JOHN_DEERE as cfg } from "@/lib/marcas/john-deere";
import { resumoMarcaFn, acharMant, headMarca } from "@/lib/marca-seo";
import { cabecalhoSEO } from "@/lib/seo-estandar";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-john-deere/mantenimiento/$tema")({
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
