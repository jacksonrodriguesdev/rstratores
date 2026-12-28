// Padrão comercial de SEO (ver docs/SEO_PADRAO_COMERCIAL.md). Fonte única de verdade para os
// hubs de marca em espanhol (foco Uruguai): fórmulas de título/descrição, taxonomia de
// palavras-chave e um montador de <head>. Puro (sem dependências de servidor): importável em
// qualquer rota/componente.
import { SITE_URL } from "./site";

const nf = (n: number) => n.toLocaleString("es-UY");

// ---------------------------------------------------------------- Taxonomia de palavras-chave
// Modificadores de intenção (anexar ao long-tail quando fizer sentido).
export const MODIFICADORES_INTENCION = [
  "precio",
  "comprar",
  "original",
  "compatible",
  "código",
  "usado",
  "oferta",
  "dónde comprar",
  "cotización",
];

// Tipos de peça mais buscados (long-tail transacional) — comum a tratores de qualquer marca.
export const PIEZAS_TRACTOR = [
  "kit de junta de motor",
  "bomba hidráulica",
  "filtro de aceite",
  "filtro de combustible",
  "disco de embrague",
  "retén de cigüeñal",
  "bomba de agua",
  "turbina / turbo",
  "pistón y camisa",
  "corona y piñón",
  "cardán",
  "alternador",
];

// Cidades-polo agrícolas do Rio Grande do Sul (slugs em locais-seo.ts) para links internos no /pt.
export const CIDADES_POLO_RS = [
  "pelotas",
  "rio-grande",
  "bage",
  "santa-maria",
  "passo-fundo",
  "cruz-alta",
  "carazinho",
  "ijui",
  "santa-rosa",
  "cachoeira-do-sul",
  "santo-angelo",
  "uruguaiana",
  "alegrete",
  "caxias-do-sul",
];

// Cidades-polo agrícolas do Uruguai (slugs em locais-seo.ts) para links internos.
export const CIUDADES_POLO = [
  "montevideo",
  "canelones",
  "san-jose-de-mayo",
  "colonia-del-sacramento",
  "mercedes",
  "fray-bentos",
  "paysandu",
  "salto",
  "young",
  "durazno",
  "florida",
  "tacuarembo",
  "melo",
  "treinta-y-tres",
];

// ---------------------------------------------------------------- Fórmulas de título/descrição
const SUFIXO = " | AGRO PARTS";

export const tituloHubMarca = (marca: string) =>
  `Repuestos ${marca} en Uruguay — toda la línea${SUFIXO}`;
export const descHubMarca = (marca: string, n: number) =>
  `Más de ${nf(n)} repuestos ${marca} con código original: motor, transmisión, hidráulica, frenos y filtros. Series y modelos. Envíos a todo Uruguay y cotización por WhatsApp.`;

export const tituloSerie = (marca: string, serie: string) =>
  `Repuestos ${marca} ${serie} en Uruguay${SUFIXO}`;

export const tituloModelo = (marca: string, modelo: string) =>
  `Repuestos ${marca} ${modelo} en Uruguay${SUFIXO}`;
export const descModelo = (marca: string, modelo: string, hp?: string) =>
  `Repuestos para el tractor ${marca} ${modelo}${hp ? ` (${hp})` : ""}: motor, transmisión, tracción, hidráulica, frenos, embrague y filtros con código original. Cotizá por WhatsApp. Envíos a todo Uruguay.`;

export const tituloComponente = (marca: string, componente: string) =>
  `${componente} ${marca} en Uruguay${SUFIXO}`;
export const descComponente = (marca: string, componente: string, n: number) =>
  `${nf(n)} repuestos de ${componente.toLowerCase()} ${marca} con código original y compatibilidad. Envíos a todo Uruguay y cotización por WhatsApp.`;

// ---------------------------------------------------------------- Montador de <head>
// Reduz o boilerplate das rotas: title + description + Open Graph + canonical + JSON-LD.
export function cabecalhoSEO(opts: {
  path: string; // caminho a partir da raiz, ex.: "/repuestos-john-deere"
  title: string;
  description: string;
  jsonld?: unknown[];
}) {
  const url = `${SITE_URL}${opts.path}`;
  return {
    links: [{ rel: "canonical", href: url }],
    meta: [
      { title: opts.title },
      { name: "description", content: opts.description },
      { property: "og:url", content: url },
      { property: "og:title", content: opts.title },
      { property: "og:description", content: opts.description },
      { property: "og:type", content: "website" },
    ],
    scripts: (opts.jsonld ?? []).map((ld) => ({
      type: "application/ld+json",
      children: JSON.stringify(ld),
    })),
  };
}

// ---------------------------------------------------------------- JSON-LD reutilizável
// BreadcrumbList: a trilha da página. Toda página de listagem/categoria deve ter (o Google mostra
// a trilha no resultado e entende a hierarquia do site). `url` sempre absoluta (com SITE_URL).
export function ldBreadcrumb(itens: Array<{ nome: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: itens.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.nome,
      item: it.url,
    })),
  };
}

// ItemList: a lista de itens/links de uma página de catálogo. Ajuda o Google a entender a listagem
// e pode virar carrossel. `url` absoluta.
export function ldItemList(itens: Array<{ nome: string; url: string }>, nome?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    ...(nome ? { name: nome } : {}),
    numberOfItems: itens.length,
    itemListElement: itens.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.nome,
      url: it.url,
    })),
  };
}

// FAQPage: perguntas e respostas de uma guia (rich result de FAQ). Use só quando as perguntas
// aparecem de verdade na página (exigência do Google).
export function ldFAQ(qas: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: qas.map((x) => ({
      "@type": "Question",
      name: x.q,
      acceptedAnswer: { "@type": "Answer", text: x.a },
    })),
  };
}

// JSON-LD de loja/oferta padrão para páginas comerciais de marca. Bilíngue: es = Uruguai,
// pt = Rio Grande do Sul / Brasil.
export function ldStoreMarca(opts: {
  url: string;
  nome: string;
  marca: string;
  total?: number;
  categoriaProduto?: string;
  idioma?: "es" | "pt";
}) {
  const pt = opts.idioma === "pt";
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    name: `AGRO PARTS — ${opts.nome}`,
    description: pt
      ? `${opts.nome} com código original. Enviamos para todo o Rio Grande do Sul e o Brasil.`
      : `${opts.nome} en Uruguay, con código original. Envíos a todo el país.`,
    url: opts.url,
    brand: { "@type": "Brand", name: opts.marca },
    areaServed: pt ? "BR" : "Uruguay",
    ...(opts.total && opts.total > 0
      ? {
          makesOffer: {
            "@type": "Offer",
            itemOffered: {
              "@type": "Product",
              category: opts.categoriaProduto ?? (pt ? "Peças agrícolas" : "Repuestos agrícolas"),
              name: opts.nome,
            },
          },
        }
      : {}),
  };
}
