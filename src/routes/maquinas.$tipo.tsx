import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { listarAnunciosFn, conteoDeptosFn, conteoTiposFn } from "@/lib/marketplace";
import { tipoPorSlug, tituloMaquinas, descripcionMaquinas } from "@/lib/seo-maquinas";
import { PaginaMaquinasSeo } from "@/components/marketplace/PaginaMaquinasSeo";

export const Route = createFileRoute("/maquinas/$tipo")({
  loader: async ({ params }) => {
    const tipo = tipoPorSlug(params.tipo);
    if (!tipo) throw notFound();
    const [lista, conteoDeptos, conteoTipos] = await Promise.all([
      listarAnunciosFn({ data: { tipo: tipo.id, porPagina: 24 } }),
      conteoDeptosFn({ data: { tipo: tipo.id } }),
      conteoTiposFn(),
    ]);
    return { tipo, lista, conteoDeptos, conteoTipos };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {};
    const { tipo, lista } = loaderData;
    const url = `${SITE_URL}/maquinas/${params.tipo}`;
    const titulo = `${tituloMaquinas(tipo)} | AGRO PARTS Marketplace`;
    const desc = descripcionMaquinas(tipo, lista.total);
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { property: "og:title", content: titulo },
        { property: "og:description", content: desc },
      ],
    };
  },
  component: Pagina,
});

function Pagina() {
  const d = Route.useLoaderData();
  return (
    <PaginaMaquinasSeo
      tipo={d.tipo}
      lista={d.lista}
      conteoDeptos={d.conteoDeptos}
      conteoTipos={d.conteoTipos}
    />
  );
}
