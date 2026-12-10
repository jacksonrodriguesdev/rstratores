import { createFileRoute, notFound } from "@tanstack/react-router";
import { JOHN_DEERE as cfg } from "@/lib/marcas/john-deere";
import { resumoMarcaFn, acharModelo, headMarca } from "@/lib/marca-seo";
import type { Idioma } from "@/lib/idioma";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-john-deere/modelo/$modelo")({
  loader: async ({ params }) => {
    const modelo = acharModelo(cfg, params.modelo);
    if (!modelo) throw notFound();
    return { resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }), modelo };
  },
  head: ({ match, loaderData }) => {
    if (!loaderData) return {};
    const idioma: Idioma = match.context?.idioma ?? "es";
    return headMarca(cfg, { kind: "modelo", modelo: loaderData.modelo }, loaderData.resumo, idioma);
  },
  component: Pagina,
});

function Pagina() {
  const { resumo, modelo } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "modelo", modelo }} resumo={resumo} />;
}
