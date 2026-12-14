import type { DadosBanner, Idioma } from "../../lib/banners/tipos";
import { comPrefixo } from "../../lib/idioma";

// Props padrão de todo componente de banner: os dados preenchidos + idioma do visitante.
export type BannerCompProps = { data: DadosBanner; idioma: Idioma };

// Props dos pop-ups (fora do fluxo): recebem o id do banner (p/ exibir-uma-vez) e, no admin,
// `preview` para renderizar inline (sem overlay/sessão).
export type PopupCompProps = {
  id?: number | string | null;
  data: DadosBanner;
  idioma: Idioma;
  preview?: boolean;
};

// Resolve um link do banner: interno ("/...") ganha o prefixo /pt quando pt; externo passa.
// Vazio → undefined (vira <a> sem href / cursor padrão).
export function linkBanner(link: unknown, idioma: Idioma): string | undefined {
  const s = typeof link === "string" ? link.trim() : "";
  if (!s || s === "#") return undefined;
  if (s.startsWith("/")) return comPrefixo(s, idioma);
  return s;
}

export const str = (v: unknown): string => (typeof v === "string" ? v : "");
export const num = (v: unknown, fallback: number): number =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;

// Resolve a URL de uma imagem do banner. Uploads são gravados como caminho relativo
// (ex.: "site/hero/123.webp") e servidos em /uploads/. URLs externas (http), absolutas
// (/...) ou data: passam inalteradas. Idempotente — seguro aplicar em qualquer <img>.
export const img = (v: unknown): string => {
  const s = typeof v === "string" ? v.trim() : "";
  if (!s) return "";
  if (/^(https?:\/\/|\/|data:)/.test(s)) return s;
  return `/uploads/${s}`;
};
