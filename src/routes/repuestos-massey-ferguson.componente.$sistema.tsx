import { createFileRoute, notFound } from "@tanstack/react-router";
import { MASSEY_FERGUSON as cfg } from "@/lib/marcas/massey-ferguson";
import { resumoMarcaFn, acharSistema, headMarca } from "@/lib/marca-seo";
import type { Idioma } from "@/lib/idioma";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-massey-ferguson/componente/$sistema")({
  loader: async ({ params }) => {
    const sistema = acharSistema(cfg, params.sistema);
    if (!sistema) throw notFound();
    return { resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }), sistema };
  },
  head: ({ match, loaderData }) => {
    if (!loaderData) return {};
    const idioma: Idioma = match.context?.idioma ?? "es";
    return headMarca(
      cfg,
      { kind: "sistema", sistema: loaderData.sistema },
      loaderData.resumo,
      idioma,
    );
  },
  component: Pagina,
});

function Pagina() {
  const { resumo, sistema } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "sistema", sistema }} resumo={resumo} />;
}
