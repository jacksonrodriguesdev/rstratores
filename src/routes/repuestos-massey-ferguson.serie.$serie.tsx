import { createFileRoute, notFound } from "@tanstack/react-router";
import { MASSEY_FERGUSON as cfg } from "@/lib/marcas/massey-ferguson";
import { resumoMarcaFn, acharSerie, headMarca } from "@/lib/marca-seo";
import type { Idioma } from "@/lib/idioma";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-massey-ferguson/serie/$serie")({
  loader: async ({ params }) => {
    const serie = acharSerie(cfg, params.serie);
    if (!serie) throw notFound();
    return { resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }), serie };
  },
  head: ({ match, loaderData }) => {
    if (!loaderData) return {};
    const idioma: Idioma = match.context?.idioma ?? "es";
    return headMarca(cfg, { kind: "serie", serie: loaderData.serie }, loaderData.resumo, idioma);
  },
  component: Pagina,
});

function Pagina() {
  const { resumo, serie } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "serie", serie }} resumo={resumo} />;
}
