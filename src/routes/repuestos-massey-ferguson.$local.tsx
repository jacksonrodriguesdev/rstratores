import { createFileRoute, notFound } from "@tanstack/react-router";
import { MASSEY_FERGUSON as cfg } from "@/lib/marcas/massey-ferguson";
import { resumoMarcaFn, acharLocal, headMarca } from "@/lib/marca-seo";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

// Página de cidade do Massey Ferguson no Uruguai (ex.: /repuestos-massey-ferguson/mercedes). Só espanhol.
export const Route = createFileRoute("/repuestos-massey-ferguson/$local")({
  loader: async ({ params }) => {
    const local = acharLocal(cfg, params.local);
    if (!local) throw notFound();
    return { resumo: await resumoMarcaFn({ data: { marca: cfg.marca } }), local };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    return headMarca(cfg, { kind: "local", local: loaderData.local }, loaderData.resumo, "es");
  },
  component: Pagina,
});

function Pagina() {
  const { resumo, local } = Route.useLoaderData();
  return <PaginaMarcaSEO config={cfg} facet={{ kind: "local", local }} resumo={resumo} />;
}
