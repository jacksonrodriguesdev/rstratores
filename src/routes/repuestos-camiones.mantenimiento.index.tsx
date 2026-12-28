import { createFileRoute, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { resumoCamionesFn } from "@/lib/caminhoes";
import { PaginaCamionGuiasHub, ldCamionGuiasHub } from "@/components/PaginaCamionGuia";

// /repuestos-camiones/mantenimiento: hub das guias de manutenção de caminhão (espanhol).
export const Route = createFileRoute("/repuestos-camiones/mantenimiento/")({
  loader: async () => {
    const resumo = await resumoCamionesFn();
    if (!resumo.ativa) throw notFound();
    return {};
  },
  head: () => {
    const url = `${SITE_URL}/repuestos-camiones/mantenimiento`;
    const titulo = "Guías de mantenimiento de camiones en Uruguay | AGRO PARTS";
    const desc =
      "Guías de mantenimiento de camión: cada cuánto cambiar filtros y aceites, síntomas de frenos, embrague y turbo gastados, sistema de aire y suspensión. Repuestos multimarca con código.";
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:url", content: url },
        { property: "og:title", content: titulo },
        { property: "og:description", content: desc },
      ],
      scripts: ldCamionGuiasHub(url).map((ld) => ({
        type: "application/ld+json",
        children: JSON.stringify(ld),
      })),
    };
  },
  component: PaginaCamionGuiasHub,
});
