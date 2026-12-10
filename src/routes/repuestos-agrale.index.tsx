import { createFileRoute } from "@tanstack/react-router";
import { AGRALE as cfg } from "@/lib/marcas/agrale";
import { resumoMarcaFn, headMarca } from "@/lib/marca-seo";
import type { Idioma } from "@/lib/idioma";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-agrale/")({
  loader: async () => ({ resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }) }),
  head: ({ match, loaderData }) => {
    if (!loaderData) return {};
    const idioma: Idioma = match.context?.idioma ?? "es";
    return headMarca(cfg, { kind: "hub" }, loaderData.resumo, idioma);
  },
  component: Pagina,
});

function Pagina() {
  const { resumo } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "hub" }} resumo={resumo} />;
}
