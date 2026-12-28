import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoCamionesFn } from "@/lib/caminhoes";
import { guiaCamionPorSlug } from "@/lib/seo-camiones-guias";
import { PaginaCamionGuia, ldCamionGuia } from "@/components/PaginaCamionGuia";

// /repuestos-camiones/mantenimiento/<tema>: guia de manutenção de caminhão (espanhol).
export const Route = createFileRoute("/repuestos-camiones/mantenimiento/$tema")({
  loader: async ({ params }) => {
    const guia = guiaCamionPorSlug(params.tema);
    if (!guia) throw notFound();
    const resumo = await resumoCamionesFn();
    if (!resumo.ativa) throw notFound();
    return { guia };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { guia } = loaderData;
    const url = `${SITE_URL}/repuestos-camiones/mantenimiento/${guia.slug}`;
    const titulo = `${guia.titulo} | AGRO PARTS`;
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { title: titulo },
        { name: "description", content: guia.resumen },
        { property: "og:url", content: url },
        { property: "og:title", content: titulo },
        { property: "og:description", content: guia.resumen },
        { property: "og:type", content: "article" },
      ],
      scripts: ldCamionGuia(guia, url).map((ld) => ({
        type: "application/ld+json",
        children: JSON.stringify(ld),
      })),
    };
  },
  component: Pagina,
});

function Pagina() {
  const { guia } = Route.useLoaderData();
  return <PaginaCamionGuia guia={guia} />;
}
