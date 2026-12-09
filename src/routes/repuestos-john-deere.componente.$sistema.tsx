import { createFileRoute, notFound } from "@tanstack/react-router";
import { JOHN_DEERE as cfg } from "@/lib/marcas/john-deere";
import { resumoMarcaFn, acharSistema, headMarca } from "@/lib/marca-seo";
import { cabecalhoSEO } from "@/lib/seo-estandar";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

export const Route = createFileRoute("/repuestos-john-deere/componente/$sistema")({
  loader: async ({ params }) => {
    const sistema = acharSistema(cfg, params.sistema);
    if (!sistema) throw notFound();
    return { resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }), sistema };
  },
  head: ({ loaderData }) =>
    loaderData
      ? cabecalhoSEO(
          headMarca(cfg, { kind: "sistema", sistema: loaderData.sistema }, loaderData.resumo),
        )
      : {},
  component: Pagina,
});

function Pagina() {
  const { resumo, sistema } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "sistema", sistema }} resumo={resumo} />;
}
