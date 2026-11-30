// SEO do Marketplace: slugs de tipo e departamento para as páginas /maquinas/:tipo/:ciudad.
import { TIPOS_MAQUINA, DEPARTAMENTOS_UY } from "./marketplace";

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Tipos com slug plural em espanhol (tractores, cosechadoras…).
export type TipoSeo = { id: string; slug: string; es: string; pt: string; singular: string };
export const TIPOS_SEO: TipoSeo[] = TIPOS_MAQUINA.map((t) => ({
  id: t.id,
  slug: slugify(t.es),
  es: t.es,
  pt: t.pt,
  singular: t.es.replace(/es$|s$/i, ""), // Tractor, Cosechadora…
}));

export const tipoPorSlug = (slug: string) => TIPOS_SEO.find((t) => t.slug === slug) || null;

// Departamentos do Uruguai com slug.
export type DeptoSeo = { nome: string; slug: string };
export const DEPTOS_SEO: DeptoSeo[] = DEPARTAMENTOS_UY.map((d) => ({ nome: d, slug: slugify(d) }));
export const deptoPorSlug = (slug: string) => DEPTOS_SEO.find((d) => d.slug === slug) || null;

// Título e descrição SEO.
export function tituloMaquinas(tipo: TipoSeo, depto?: DeptoSeo | null) {
  return depto
    ? `${tipo.es} usados y nuevos en ${depto.nome}, Uruguay`
    : `${tipo.es} usados y nuevos en Uruguay`;
}
export function descripcionMaquinas(tipo: TipoSeo, total: number, depto?: DeptoSeo | null) {
  const donde = depto ? `en ${depto.nome}` : "en todo Uruguay";
  return `Comprá y vendé ${tipo.es.toLowerCase()} ${donde}. ${total} ${
    total === 1 ? "máquina publicada" : "máquinas publicadas"
  } en el Marketplace de AGRO PARTS. Contacto directo con el vendedor.`;
}
