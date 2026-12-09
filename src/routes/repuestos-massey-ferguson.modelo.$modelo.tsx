import { createFileRoute, notFound } from "@tanstack/react-router";
import { MASSEY_FERGUSON as cfg } from "@/lib/marcas/massey-ferguson";
import { resumoMarcaFn, acharModelo, headMarca } from "@/lib/marca-seo";
import { cabecalhoSEO } from "@/lib/seo-estandar";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-massey-ferguson/modelo/$modelo")({
  loader: async ({ params }) => {
    const modelo = acharModelo(cfg, params.modelo);
    if (!modelo) throw notFound();
    return { resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }), modelo };
  },
  head: ({ loaderData }) =>
    loaderData
      ? cabecalhoSEO(
          headMarca(cfg, { kind: "modelo", modelo: loaderData.modelo }, loaderData.resumo),
        )
      : {},
  component: Pagina,
});

function Pagina() {
  const { resumo, modelo } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "modelo", modelo }} resumo={resumo} />;
}
