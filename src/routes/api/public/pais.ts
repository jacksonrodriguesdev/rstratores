import { createFileRoute } from "@tanstack/react-router";

// País do visitante pelo IP (base offline DB-IP, o IP não é gravado). Usado pela faixa
// "Ver em português" para quem está no Brasil e entrou numa página em espanhol.
export const Route = createFileRoute("/api/public/pais")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        let pais: string | null = null;
        try {
          const r = await import("@/lib/rastreio.server");
          pais = (await r.localizar(r.ipDaRequisicao(request))).country_code ?? null;
        } catch {
          /* sem base de localização: sem faixa */
        }
        return Response.json(
          { pais },
          { headers: { "Cache-Control": "private, no-store" } },
        );
      },
    },
  },
});
