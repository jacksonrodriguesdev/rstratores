import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { listarAnunciosFn, conteoDeptosFn, conteoTiposFn } from "@/lib/marketplace";
import { tipoPorSlug, deptoPorSlug, tituloMaquinas, descripcionMaquinas } from "@/lib/seo-maquinas";
import { PaginaMaquinasSeo } from "@/components/marketplace/PaginaMaquinasSeo";

// /maquinas/<tipo>/<ciudad> — ex.: /maquinas/tractores/salto
export const Route = createFileRoute("/maquinas/$tipo_/$ciudad")({
  loader: async ({ params }) => {
    const tipo = tipoPorSlug(params.tipo);
    const depto = deptoPorSlug(params.ciudad);
    if (!tipo || !depto) throw notFound();
    const [lista, conteoDeptos, conteoTipos] = await Promise.all([
      listarAnunciosFn({ data: { tipo: tipo.id, departamento: depto.nome, porPagina: 24 } }),
      conteoDeptosFn({ data: { tipo: tipo.id } }),
      conteoTiposFn(),
    ]);
    return { tipo, depto, lista, conteoDeptos, conteoTipos };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {};
    const { tipo, depto, lista } = loaderData;
    const url = `${SITE_URL}/maquinas/${params.tipo}/${params.ciudad}`;
    const titulo = `${tituloMaquinas(tipo, depto)} | AGRO PARTS Marketplace`;
    const desc = descripcionMaquinas(tipo, lista.total, depto);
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
      depto={d.depto}
      lista={d.lista}
      conteoDeptos={d.conteoDeptos}
      conteoTipos={d.conteoTipos}
    />
  );
}
