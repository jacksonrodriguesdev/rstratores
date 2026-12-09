import { createFileRoute } from "@tanstack/react-router";
import { JOHN_DEERE as cfg } from "@/lib/marcas/john-deere";
import { resumoMarcaFn, headMarca } from "@/lib/marca-seo";
import { cabecalhoSEO } from "@/lib/seo-estandar";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-john-deere/")({
  loader: async () => ({ resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }) }),
  head: ({ loaderData }) =>
    loaderData ? cabecalhoSEO(headMarca(cfg, { kind: "hub" }, loaderData.resumo)) : {},
  component: Pagina,
});

function Pagina() {
  const { resumo } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "hub" }} resumo={resumo} />;
}
