import { createFileRoute, notFound } from "@tanstack/react-router";
import { NEW_HOLLAND as cfg } from "@/lib/marcas/new-holland";
import { resumoMarcaFn, acharLocal, headMarca } from "@/lib/marca-seo";
import { PaginaMarcaSEO } from "@/components/PaginaMarcaSEO";

// Página de cidade da New Holland no Uruguai (ex.: /repuestos-new-holland/mercedes). Só espanhol.
export const Route = createFileRoute("/repuestos-new-holland/$local")({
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
