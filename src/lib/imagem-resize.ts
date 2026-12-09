// Redimensionamento de imagens sob demanda (rota /img/{w}/{caminho}).
// Função pura, usada no cliente e no servidor; a rota é src/routes/img.$.ts.
// Só redimensiona fotos locais (uploads). Externas (http), SVG e GIF passam direto.

export const LARGURAS_RESIZE = [80, 160, 240, 320, 480, 640, 768, 1024] as const;
export type LarguraResize = (typeof LARGURAS_RESIZE)[number];

// Largura permitida mais próxima (pra não encher o cache de disco com tamanhos arbitrários)
export function larguraPermitida(w: number): LarguraResize {
  let melhor: LarguraResize = LARGURAS_RESIZE[LARGURAS_RESIZE.length - 1];
  let dif = Infinity;
  for (const l of LARGURAS_RESIZE) {
    const d = Math.abs(l - w);
    if (d < dif) {
      dif = d;
      melhor = l;
    }
  }
  return melhor;
}

// Endereço público de uma foto (prefixa /uploads/ quando vem só o caminho relativo do upload).
// Externas (http) e absolutas (/...) passam como estão.
export function urlFoto(src: string): string {
  return src.startsWith("http") || src.startsWith("/") ? src : `/uploads/${src}`;
}

// Dá pra redimensionar? Externas, assets públicos (/algo que não seja /uploads), SVG e GIF: não.
export function podeResize(src: string | null | undefined): src is string {
  if (!src) return false;
  if (/^https?:\/\//i.test(src)) return false;
  if (src.startsWith("/") && !src.startsWith("/uploads/")) return false;
  const ext = src.split("?")[0].split(".").pop()?.toLowerCase();
  return ext !== "svg" && ext !== "gif";
}

// Caminho relativo dentro da pasta de uploads
function relUploads(src: string): string {
  let s = src.replace(/^\/+/, "");
  if (s.startsWith("uploads/")) s = s.slice("uploads/".length);
  return s;
}

// URL da imagem redimensionada (webp) na largura pedida
export function urlResize(src: string, w: number): string {
  const rel = relUploads(src)
    .split("/")
    .map((p) => encodeURIComponent(p))
    .join("/");
  return `/img/${larguraPermitida(w)}/${rel}`;
}

// srcset com várias larguras (o navegador escolhe pela densidade e pelo "sizes")
export function srcSetResize(src: string, larguras: readonly number[] = LARGURAS_RESIZE): string {
  return larguras.map((w) => `${urlResize(src, w)} ${w}w`).join(", ");
}
