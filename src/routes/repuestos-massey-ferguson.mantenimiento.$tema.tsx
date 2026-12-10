import { createFileRoute, notFound } from "@tanstack/react-router";
import { MASSEY_FERGUSON as cfg } from "@/lib/marcas/massey-ferguson";
import { resumoMarcaFn, acharMant, headMarca } from "@/lib/marca-seo";
import type { Idioma } from "@/lib/idioma";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-massey-ferguson/mantenimiento/$tema")({
  loader: async ({ params }) => {
    const art = acharMant(cfg, params.tema);
    if (!art) throw notFound();
    return { resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }), art };
  },
  head: ({ match, loaderData }) => {
    if (!loaderData) return {};
    const idioma: Idioma = match.context?.idioma ?? "es";
    return headMarca(cfg, { kind: "mant", art: loaderData.art }, loaderData.resumo, idioma);
  },
  component: Pagina,
});

function Pagina() {
  const { resumo, art } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "mant", art }} resumo={resumo} />;
}
