import { createFileRoute } from "@tanstack/react-router";

// Redimensiona fotos de uploads sob demanda: /img/{largura}/{caminho}.
// Gera WebP no tamanho pedido, guarda em disco (uploads/.cache) e serve com cache longo.
// Se o sharp não estiver disponível (ou der erro), entrega o original — nunca quebra a imagem.
// Helper de URL/larguras: src/lib/imagem-resize.ts.

const TIPOS: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  jfif: "image/jpeg",
};

const LONGO = "public, max-age=31536000, immutable";

export const Route = createFileRoute("/img/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = await import("path");
        const fs = await import("fs/promises");
        const { LARGURAS_RESIZE } = await import("@/lib/imagem-resize");
        const { pastaUploads } = await import("@/lib/uploads.server");

        const splat = decodeURIComponent(params._splat ?? "");
        const barra = splat.indexOf("/");
        if (barra <= 0) return new Response("Não encontrado", { status: 404 });
        const largura = Number(splat.slice(0, barra));
        const rel = splat.slice(barra + 1);
        if (!(LARGURAS_RESIZE as readonly number[]).includes(largura) || !rel) {
          return new Response("Pedido inválido", { status: 400 });
        }

        const raiz = pastaUploads();
        const arquivo = path.resolve(raiz, rel);
        // Não deixa sair da pasta de uploads nem entrar na pasta privada ou no próprio cache
        const relativo = path.relative(raiz, arquivo).split(path.sep).join("/");
        if (
          !arquivo.startsWith(raiz + path.sep) ||
          /^privado(\/|$)/i.test(relativo) ||
          /^\.cache(\/|$)/i.test(relativo)
        ) {
          return new Response("Não encontrado", { status: 404 });
        }

        const ext = arquivo.split(".").pop()?.toLowerCase() ?? "";
        if (!TIPOS[ext]) return new Response("Não encontrado", { status: 404 });

        const servirOriginal = async () => {
          try {
            const buf = await fs.readFile(arquivo);
            return new Response(new Uint8Array(buf), {
              headers: { "Content-Type": TIPOS[ext], "Cache-Control": LONGO },
            });
          } catch {
            return new Response("Não encontrado", { status: 404 });
          }
        };

        // Cache em disco do WebP já redimensionado
        const cache = path.resolve(raiz, ".cache", `w${largura}`, `${relativo}.webp`);
        try {
          const buf = await fs.readFile(cache);
          return new Response(new Uint8Array(buf), {
            headers: { "Content-Type": "image/webp", "Cache-Control": LONGO },
          });
        } catch {
          /* ainda não gerado: gera abaixo */
        }

        // sharp é opcional: se não carregar, serve o original (sem regressão)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let sharp: any;
        try {
          const mod: any = await import("sharp");
          sharp = mod.default ?? mod;
        } catch {
          return servirOriginal();
        }

        try {
          const origem = await fs.readFile(arquivo);
          const webp = await sharp(origem)
            .rotate() // respeita a orientação EXIF
            .resize({ width: largura, withoutEnlargement: true })
            .webp({ quality: 78 })
            .toBuffer();
          await fs.mkdir(path.dirname(cache), { recursive: true });
          await fs.writeFile(cache, webp).catch(() => {});
          return new Response(new Uint8Array(webp), {
            headers: { "Content-Type": "image/webp", "Cache-Control": LONGO },
          });
        } catch {
          // Arquivo corrompido ou formato que o sharp não abre: cai no original
          return servirOriginal();
        }
      },
    },
  },
});
