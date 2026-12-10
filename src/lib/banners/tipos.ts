// Tipos do CMS de banners/páginas (port do Repuestos Avenida). Ver docs/CMS_BANNERS.md.
// Puro (sem servidor): importável no site e no admin.

// Páginas que podem receber banners (como no Avenida + nossas). product e
// product_after_reviews compartilham regras (dois lugares na mesma página).
export const PAGINAS = [
  "home",
  "shop",
  "product",
  "product_after_reviews",
  "category",
  "brand",
] as const;
export type Pagina = (typeof PAGINAS)[number];

export const PAGINA_ROTULO: Record<Pagina, string> = {
  home: "Home",
  shop: "Loja",
  product: "Produto",
  product_after_reviews: "Produto (após avaliações)",
  category: "Categorias",
  brand: "Marcas",
};

export type Pais = "ambos" | "UY" | "BR";
export type StatusBanner = "draft" | "published";
export type Idioma = "es" | "pt";

// Valor JSON serializável (as server functions do TanStack exigem retorno/entrada
// serializável — `unknown` não passa). data e default usam isto.
export type JsonValue = string | number | boolean | null | JsonValue[] | { [k: string]: JsonValue };
export type DadosBanner = Record<string, JsonValue>;

// Campo dinâmico de um template (o admin monta o formulário a partir daqui).
export type CampoTipo =
  | "text"
  | "textarea"
  | "url"
  | "image"
  | "palette"
  | "bool"
  | "select"
  | "number"
  | "datahora"
  | "lista";

export type Campo = {
  key: string;
  type: CampoTipo;
  label: string;
  label_pt?: string;
  default?: JsonValue;
  help?: string;
  // Campo de texto com versão pt (guarda `${key}_pt` no data). Vale para text/textarea/url.
  bilingue?: boolean;
  options?: Array<[string, string]>; // select: [valor, rótulo]
  fields?: Campo[]; // lista: campos de cada item
  max?: number; // lista: máximo de itens
};

export type Grupo = {
  label: string;
  label_pt?: string;
  description?: string;
  fields: Campo[];
};

// config do banner_template (JSON): categoria p/ agrupar no admin + grupos de campos.
export type TemplateConfig = {
  category: string;
  description?: string;
  groups: Record<string, Grupo>;
};

export type BannerTemplate = {
  id: number;
  name: string;
  key: string;
  config: TemplateConfig;
};

// Instância preenchida. data = valores dos campos (bilíngue: `${key}` e `${key}_pt`).
export type Banner = {
  id: number;
  parent_banner_id: number | null;
  banner_template_id: number;
  internal_title: string;
  page: Pagina;
  pais: Pais;
  position: number;
  data: DadosBanner;
  status: StatusBanner;
  published_at: string | null;
  template?: BannerTemplate;
};

// País do visitante conforme o idioma (es = Uruguai, pt = Brasil).
export const paisDoIdioma = (idioma: Idioma): Exclude<Pais, "ambos"> =>
  idioma === "pt" ? "BR" : "UY";

// Um banner de país `pais` aparece para o visitante de `idioma`?
export const bannerVisivel = (pais: Pais, idioma: Idioma) =>
  pais === "ambos" || pais === paisDoIdioma(idioma);

// Lê um valor de texto do data no idioma (cai no es quando o pt está vazio).
export const txt = (data: DadosBanner, key: string, idioma: Idioma): string => {
  const es = (data[key] as string) ?? "";
  if (idioma !== "pt") return es;
  const pt = (data[`${key}_pt`] as string) ?? "";
  return pt || es;
};
