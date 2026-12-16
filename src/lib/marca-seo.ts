// Engine reutilizável de SEO por marca de trator (espanhol, foco Uruguai). Segue o padrão comercial
// (docs/SEO_PADRAO_COMERCIAL.md). Cada marca entrega um MarcaConfig (dados curados) e as rotas +
// o componente PaginaMarcaSEO consomem este engine. Facetas: hub, série, modelo, componente e
// manutenção. Puro, exceto a server function de resumo.
import { createServerFn } from "@tanstack/react-start";
import { slugify } from "./seo-paginas";
import { ldStoreMarca } from "./seo-estandar";
import { PIEZAS_TRACTOR } from "./seo-estandar";
import { linksIdioma, comPrefixo, OG_LOCALE, type Idioma } from "./idioma";
import { SITE_URL } from "./site";

const nf = (n: number, idioma: Idioma = "es") =>
  n.toLocaleString(idioma === "pt" ? "pt-BR" : "es-UY");

// ---------------------------------------------------------------- Tipos de dados (por marca)
// Cada campo de texto tem versão es (Uruguai) e pt (Brasil/RS). Dados estruturais (slug, série,
// categorias) são neutros de idioma.
export type SerieM = {
  slug: string;
  rotulo: string;
  faixa: string;
  resumen_es: string;
  resumen_pt: string;
};
export type ModeloM = {
  slug: string;
  modelo: string;
  serie: string; // slug da série
  hp?: string;
  motor?: string;
  nota_es?: string;
};
export type SistemaM = {
  slug: string;
  es: string;
  pt: string;
  cats: string[]; // categorias exatas do banco (tabela agricolas) para a contagem
  prefixo?: boolean; // soma categorias que começam com cats[0] (colheitadeiras)
  busca?: string; // termo de busca para a loja quando é temático
  resumen_es: string;
  resumen_pt: string;
};
export type SeccionMant = { h_es: string; p_es: string; h_pt: string; p_pt: string };
// Categoria da guia técnica, para agrupar a biblioteca de conteúdo na página.
export type CategoriaMant =
  | "mantenimiento"
  | "transmision"
  | "motor"
  | "repotenciacion"
  | "lubricantes"
  | "electrica"
  | "hidraulica";
export type MantM = {
  slug: string;
  titulo_es: string;
  titulo_pt: string;
  resumen_es: string;
  resumen_pt: string;
  categoria?: CategoriaMant; // default: "mantenimiento"
  secciones: SeccionMant[];
};

// Página de cidade da marca (ex.: /repuestos-john-deere/mercedes). Cada cidade tem texto próprio
// (zona agrícola real → séries JD em foco → peças ligadas por tema), para não ser conteúdo repetido.
export type LocalM = {
  slug: string;
  ciudad: string;
  departamento: string; // departamento do Uruguai
  zona: string; // rótulo curto da zona agrícola, ex.: "arroz y ganadería"
  series: string[]; // slugs das séries JD típicas da zona (destaque + links)
  foco: string; // slug do sistema em foco (peças ligadas por tema)
  foco2?: string; // segundo sistema em foco
  vizinhos: string[]; // slugs de outras cidades (links internos)
  intro_es: string; // 2 a 4 frases ÚNICAS desta cidade
  gancho_es: string; // 1 frase extra (lavoura/máquina típica), única por cidade
};

export type MarcaConfig = {
  marca: string; // valor no banco (ex.: "Massey Ferguson")
  slug: string; // namespace de URL (ex.: "massey-ferguson" → /repuestos-massey-ferguson)
  cor: string; // cor do hero (hex)
  tagline_es: string; // linha curta sob o H1 do hub
  tagline_pt: string;
  texto_seo_es: string; // parágrafo "Distribuidora..." específico da marca
  texto_seo_pt: string;
  series: SerieM[];
  modelos: ModeloM[];
  sistemas: SistemaM[];
  mantenimiento: MantM[];
  piezas: string[];
  locais?: LocalM[]; // cidades (faceta /$local). Só es (Uruguai) por enquanto.
};

export type ResumoMarcaPublico = {
  total: number;
  comFoto: number;
  porCategoria: Record<string, number>;
  // Peças reais em estoque, com foto: o hub da marca linka direto para elas (/produto/<sku>),
  // passando autoridade do hub forte para as páginas de peça (ajuda as "quase lá" a subir no Google).
  destaques: Array<{ sku: string; codigo: string; nome: string }>;
};

export type FacetMarca =
  | { kind: "hub" }
  | { kind: "serie"; serie: SerieM }
  | { kind: "modelo"; modelo: ModeloM }
  | { kind: "sistema"; sistema: SistemaM }
  | { kind: "mant"; art: MantM }
  | { kind: "local"; local: LocalM };

// ---------------------------------------------------------------- Helpers de construção de dados
export const M = (
  modelo: string,
  serie: string,
  extra: Partial<Omit<ModeloM, "slug" | "modelo" | "serie">> = {},
): ModeloM => ({ slug: slugify(modelo), modelo, serie, ...extra });

export const DISCLAIMER_ES =
  "Los intervalos varían según el modelo, el año y las condiciones de trabajo. Confirmá siempre los valores exactos en el manual del operador o con un concesionario.";
export const DISCLAIMER_PT =
  "Os intervalos variam conforme o modelo, o ano e as condições de trabalho. Confirme sempre os valores exatos no manual do operador ou com um concessionário.";

// Componentes padrão: mapeiam às categorias reais da tabela `agricolas` (iguais para toda marca).
export const SISTEMAS_PADRAO: SistemaM[] = [
  {
    slug: "motor",
    es: "Motor",
    pt: "Motor",
    cats: [],
    busca: "motor",
    resumen_es:
      "Piezas de motor: juntas, retenes, kits, bombas, culata, camisas, pistones y accesorios.",
    resumen_pt:
      "Peças de motor: juntas, retentores, kits, bombas, cabeçote, camisas, pistões e acessórios.",
  },
  {
    slug: "transmision-y-traccion",
    es: "Transmisión y tracción",
    pt: "Transmissão e tração",
    cats: ["Engrenagens e Transmissão"],
    resumen_es:
      "Engranajes, ejes, piñones, coronas y piezas de caja de cambios y del eje delantero de tracción (MFWD).",
    resumen_pt:
      "Engrenagens, eixos, pinhões, coroas e peças da caixa de câmbio e do eixo dianteiro de tração (TDA).",
  },
  {
    slug: "hidraulica",
    es: "Hidráulica y dirección",
    pt: "Hidráulica e direção",
    cats: ["Hidráulica e Pneumática"],
    resumen_es:
      "Bombas hidráulicas, válvulas, cilindros, mangueras y piezas del sistema hidráulico y de dirección.",
    resumen_pt:
      "Bombas hidráulicas, válvulas, cilindros, mangueiras e peças do sistema hidráulico e de direção.",
  },
  {
    slug: "filtros",
    es: "Filtros",
    pt: "Filtros",
    cats: ["Filtros"],
    resumen_es:
      "Filtros de aceite de motor, combustible, hidráulico, aire del motor y aire de cabina.",
    resumen_pt: "Filtros de óleo de motor, combustível, hidráulico, ar do motor e ar da cabine.",
  },
  {
    slug: "frenos-y-embragues",
    es: "Frenos y embragues",
    pt: "Freios e embreagens",
    cats: ["Freios e Embreagens"],
    resumen_es:
      "Discos de freno, platos, kits de embrague, rodamientos de empuje y piezas del sistema de frenos.",
    resumen_pt:
      "Discos de freio, platôs, kits de embreagem, rolamentos de encosto e peças do sistema de freios.",
  },
  {
    slug: "electrica",
    es: "Eléctrica y sensores",
    pt: "Elétrica e sensores",
    cats: ["Elétrica e Sensores"],
    resumen_es:
      "Alternadores, motores de arranque, sensores, interruptores y componentes eléctricos.",
    resumen_pt:
      "Alternadores, motores de partida, sensores, interruptores e componentes elétricos.",
  },
  {
    slug: "estructura-y-suspension",
    es: "Estructura y suspensión",
    pt: "Estrutura e suspensão",
    cats: ["Estrutura e Suspensão"],
    resumen_es: "Piezas de eje delantero, soportes, pivotes, bujes y estructura/suspensión.",
    resumen_pt: "Peças de eixo dianteiro, suportes, pivôs, buchas e estrutura/suspensão.",
  },
  {
    slug: "sellos-y-juntas",
    es: "Sellos y juntas",
    pt: "Retentores e juntas",
    cats: ["Vedações"],
    resumen_es:
      "Retenes, o-rings, juntas y sellos para motor, transmisión e hidráulica, con medida y código.",
    resumen_pt:
      "Retentores, o-rings, juntas e vedações para motor, transmissão e hidráulica, com medida e código.",
  },
  {
    slug: "rodamientos",
    es: "Rodamientos y mancales",
    pt: "Rolamentos e mancais",
    cats: ["Rolamentos e Mancais"],
    resumen_es: "Rodamientos, cojinetes y mancales para motor, transmisión, ruedas y cosechadora.",
    resumen_pt: "Rolamentos, bronzinas e mancais para motor, transmissão, rodas e colheitadeira.",
  },
  {
    slug: "cosechadoras",
    es: "Cosechadoras",
    pt: "Colheitadeiras",
    cats: ["Colheitadeiras"],
    prefixo: true,
    busca: "colheitadeira",
    resumen_es:
      "Piezas de cosechadora: plataforma, molinete, cribas, zarandas, cuchillas, dedos y caldeirería.",
    resumen_pt:
      "Peças de colheitadeira: plataforma, molinete, peneiras, facas, navalhas, dedos e caldeiraria.",
  },
];

// Artigos de manutenção genéricos (parametrizados pela marca). Usados pelas marcas que não têm
// conteúdo específico próprio. Intervalos de referência da linha agrícola; sempre com ressalva.
export function mantenimientoGenerico(marca: string): MantM[] {
  return [
    {
      slug: "filtros-y-aceites",
      titulo_es: `Filtros y aceites ${marca}: cada cuántas horas cambiarlos`,
      titulo_pt: `Filtros e óleos ${marca}: de quantas em quantas horas trocar`,
      resumen_es: `Guía de intervalos de cambio de filtros y aceites para tractores ${marca}, por horímetro.`,
      resumen_pt: `Guia de intervalos de troca de filtros e óleos para tratores ${marca}, por horímetro.`,
      secciones: [
        {
          h_es: "Filtro y aceite de motor",
          p_es: "Primer cambio a las 100 horas y luego cada 250 horas (o según el aceite y el manual del modelo).",
          h_pt: "Filtro e óleo de motor",
          p_pt: "Primeira troca com 100 horas e depois a cada 250 horas (ou conforme o óleo e o manual do modelo).",
        },
        {
          h_es: "Filtros de combustible",
          p_es: "Cambio cada 250 a 500 horas. En zonas con combustible sucio, revisá el separador de agua más seguido.",
          h_pt: "Filtros de combustível",
          p_pt: "Troca a cada 250 a 500 horas. Com combustível sujo, drene o separador de água com mais frequência.",
        },
        {
          h_es: "Aceite y filtro hidráulico / transmisión",
          p_es: "Primer cambio a las 100 horas y después cada 750 a 1500 horas, con el aceite indicado.",
          h_pt: "Óleo e filtro hidráulico / transmissão",
          p_pt: "Primeira troca com 100 horas e depois a cada 750 a 1500 horas, com o óleo indicado.",
        },
        {
          h_es: "Filtros de aire",
          p_es: "Aire del motor: limpieza cada 250/500 horas. Aire de cabina: cada año o a las 1500 horas.",
          h_pt: "Filtros de ar",
          p_pt: "Ar do motor: limpeza a cada 250/500 horas. Ar da cabine: a cada ano ou 1500 horas.",
        },
      ],
    },
    {
      slug: "mantenimiento-preventivo-por-horas",
      titulo_es: `Mantenimiento preventivo ${marca} por horas (horímetro)`,
      titulo_pt: `Manutenção preventiva ${marca} por horas (horímetro)`,
      resumen_es: `El mantenimiento del tractor ${marca} se rige por el horímetro, no por el calendario. Checklist por franja de horas.`,
      resumen_pt: `A manutenção do trator ${marca} segue o horímetro, não o calendário. Checklist por faixa de horas.`,
      secciones: [
        {
          h_es: "Cada día (10 h)",
          p_es: "Nivel de aceite y refrigerante, nivel hidráulico, presión de neumáticos, limpieza del radiador y vaciado del separador de agua.",
          h_pt: "Todo dia (10 h)",
          p_pt: "Nível de óleo e líquido de arrefecimento, nível hidráulico, calibragem dos pneus, limpeza do radiador e dreno do separador de água.",
        },
        {
          h_es: "Cada 250 h",
          p_es: "Cambio de aceite y filtro de motor, revisión de correas, engrase de puntos y filtros de combustible.",
          h_pt: "A cada 250 h",
          p_pt: "Troca de óleo e filtro de motor, revisão das correias, lubrificação dos pontos e filtros de combustível.",
        },
        {
          h_es: "Cada 500 h",
          p_es: "Filtros de combustible, revisión de frenos y embrague, holguras y estado de mangueras hidráulicas.",
          h_pt: "A cada 500 h",
          p_pt: "Filtros de combustível, revisão de freios e embreagem, folgas e estado das mangueiras hidráulicas.",
        },
        {
          h_es: "Cada 1000–1500 h",
          p_es: "Cambio de aceite hidráulico/transmisión y filtro, refrigerante, filtro de aire de cabina y ajuste de válvulas.",
          h_pt: "A cada 1000–1500 h",
          p_pt: "Troca de óleo hidráulico/transmissão e filtro, líquido de arrefecimento, filtro de ar da cabine e regulagem de válvulas.",
        },
      ],
    },
    {
      slug: "motor-y-refrigeracion",
      titulo_es: `Cuidados del motor ${marca}: aceite, refrigeración y turbo`,
      titulo_pt: `Cuidados do motor ${marca}: óleo, arrefecimento e turbo`,
      resumen_es: `Buenas prácticas para alargar la vida del motor de tu tractor ${marca}.`,
      resumen_pt: `Boas práticas para aumentar a vida útil do motor do seu trator ${marca}.`,
      secciones: [
        {
          h_es: "Aceite correcto",
          p_es: "Usá la viscosidad y especificación indicadas por el fabricante; el aceite correcto estira el intervalo y protege el motor.",
          h_pt: "Óleo correto",
          p_pt: "Use a viscosidade e a especificação indicadas pelo fabricante; o óleo certo estende o intervalo e protege o motor.",
        },
        {
          h_es: "Refrigeración",
          p_es: "Mantené la rejilla y el radiador limpios, el refrigerante en concentración correcta y revisá ventilador y mangueras.",
          h_pt: "Arrefecimento",
          p_pt: "Mantenha a grade e o radiador limpos, o líquido na concentração correta e verifique ventoinha e mangueiras.",
        },
        {
          h_es: "Turbo y admisión",
          p_es: "El filtro de aire tapado mata el turbo: respetá los intervalos y no apagues el motor caliente de golpe.",
          h_pt: "Turbo e admissão",
          p_pt: "Filtro de ar entupido mata o turbo: respeite os intervalos e não desligue o motor quente de uma vez.",
        },
      ],
    },
  ];
}

// Rótulo/faixa das séries em pt: só vocabulário fechado (números e siglas ficam iguais). Mantém o
// dado estrutural neutro e traduz na borda, sem duplicar rotulo/faixa por idioma em cada config.
const PT_LABEL: Array<[RegExp, string]> = [
  [/tractores medianos/g, "tratores médios"],
  [/medianos-grandes/g, "médios-grandes"],
  [/máxima potencia/g, "máxima potência"],
  [/alta potencia/g, "alta potência"],
  [/gran escala/g, "grande escala"],
  [/los más usados/g, "os mais usados"],
  [/clásicos/g, "clássicos"],
  [/antiguos/g, "antigos"],
  [/actuales/g, "atuais"],
  [/utilitarios/g, "utilitários"],
  [/\bSerie\b/g, "Série"],
];
export const rotuloSerieI = (serie: SerieM, idioma: Idioma) =>
  idioma === "pt"
    ? PT_LABEL.reduce((s, [re, pt]) => s.replace(re, pt), serie.rotulo)
    : serie.rotulo;
export const faixaSerieI = (serie: SerieM, idioma: Idioma) =>
  idioma === "pt" ? PT_LABEL.reduce((s, [re, pt]) => s.replace(re, pt), serie.faixa) : serie.faixa;

// ---------------------------------------------------------------- Lookups e cálculos
export const acharSerie = (c: MarcaConfig, slug: string) => c.series.find((s) => s.slug === slug);
export const acharModelo = (c: MarcaConfig, slug: string) => c.modelos.find((m) => m.slug === slug);
export const acharSistema = (c: MarcaConfig, slug: string) =>
  c.sistemas.find((s) => s.slug === slug);
export const acharMant = (c: MarcaConfig, slug: string) =>
  c.mantenimiento.find((a) => a.slug === slug);
export const acharLocal = (c: MarcaConfig, slug: string) =>
  (c.locais ?? []).find((l) => l.slug === slug);
export const modelosDaSerieM = (c: MarcaConfig, serieSlug: string) =>
  c.modelos.filter((m) => m.serie === serieSlug);
// Modelos das séries típicas da zona (para a página de cidade mostrar os tratores certos)
export const modelosDasSeriesM = (c: MarcaConfig, serieSlugs: string[]) =>
  c.modelos.filter((m) => serieSlugs.includes(m.serie));

export function contarSistemaM(s: SistemaM, porCategoria: Record<string, number>): number {
  if (s.prefixo && s.cats[0]) {
    let n = 0;
    for (const [k, v] of Object.entries(porCategoria)) if (k.startsWith(s.cats[0])) n += v;
    return n;
  }
  return s.cats.reduce((acc, c) => acc + (porCategoria[c] ?? 0), 0);
}

export function urlLojaMarca(marca: string, opts: { categoria?: string; q?: string } = {}): string {
  const p = new URLSearchParams();
  p.set("marca", marca);
  if (opts.categoria) p.set("categoria", opts.categoria);
  if (opts.q) p.set("q", opts.q);
  return `/loja?${p.toString()}`;
}
export function urlSistemaM(marca: string, s: SistemaM): string {
  if (!s.prefixo && s.cats[0]) return urlLojaMarca(marca, { categoria: s.cats[0] });
  return urlLojaMarca(marca, { q: s.busca });
}

export const piezasPadrao = () => PIEZAS_TRACTOR;

// ---------------------------------------------------------------- Server function (resumo por marca)
const cache = new Map<string, { quando: number; dados: ResumoMarcaPublico }>();

export const resumoMarcaFn = createServerFn({ method: "GET" })
  .validator((d: { marca: string }) => d)
  .handler(async ({ data }): Promise<ResumoMarcaPublico> => {
    const hit = cache.get(data.marca);
    if (hit && Date.now() - hit.quando < 10 * 60_000) return hit.dados;
    const { prisma } = await import("./prisma");
    const [tot, cats, dest] = await Promise.all([
      prisma.$queryRawUnsafe<{ total: bigint; comFoto: bigint }[]>(
        `SELECT COUNT(*) AS total, SUM(imagem_principal IS NOT NULL AND imagem_principal<>'') AS comFoto FROM agricolas WHERE marca=?`,
        data.marca,
      ),
      prisma.$queryRawUnsafe<{ categoria: string | null; c: bigint }[]>(
        `SELECT categoria, COUNT(*) AS c FROM agricolas WHERE marca=? GROUP BY categoria`,
        data.marca,
      ),
      // Peças reais com foto, na vitrine (categoria definida) e não agrupadas: ordem estável por SKU
      // (mesmo conjunto a cada visita → cacheável e bom para o Google rastrear sempre os mesmos links)
      prisma.$queryRawUnsafe<{ sku: string; codigo_fabricante: string | null; nome: string }[]>(
        `SELECT sku, codigo_fabricante, nome FROM agricolas
         WHERE marca=? AND category_id IS NOT NULL
           AND imagem_principal IS NOT NULL AND imagem_principal<>'' AND imagem_principal NOT LIKE '%redeparts%'
           AND (duplicado_de IS NULL OR duplicado_de='')
         ORDER BY estoque DESC, sku LIMIT 18`,
        data.marca,
      ),
    ]);
    const porCategoria: Record<string, number> = {};
    for (const r of cats) if (r.categoria) porCategoria[r.categoria] = Number(r.c);
    const dados: ResumoMarcaPublico = {
      total: Number(tot[0]?.total || 0),
      comFoto: Number(tot[0]?.comFoto || 0),
      porCategoria,
      destaques: dest.map((r) => ({
        sku: r.sku,
        codigo: (r.codigo_fabricante || r.sku).toUpperCase(),
        nome: r.nome,
      })),
    };
    cache.set(data.marca, { quando: Date.now(), dados });
    return dados;
  });

// ---------------------------------------------------------------- Montagem do <head> por faceta
// Peça = "Repuestos" (es) / "Peças" (pt). Região = Uruguai (es) / Rio Grande do Sul (pt).
const PECA_CAP = (idioma: Idioma) => (idioma === "pt" ? "Peças" : "Repuestos");
const REGIAO = (idioma: Idioma) => (idioma === "pt" ? "Rio Grande do Sul" : "Uruguay");

// Caminho interno (sempre em espanhol) + idioma → descritor de <head> para a rota.
// Devolve o objeto que o TanStack espera (links canônico/hreflang, meta e scripts JSON-LD).
function montarHead(opts: {
  path: string; // caminho interno, ex.: "/repuestos-john-deere/serie/serie-6000"
  title: string;
  description: string;
  idioma: Idioma;
  jsonld?: unknown[];
}) {
  const url = `${SITE_URL}${comPrefixo(opts.path, opts.idioma)}`;
  return {
    links: linksIdioma(opts.path, opts.idioma),
    meta: [
      { title: opts.title },
      { name: "description", content: opts.description },
      { property: "og:url", content: url },
      { property: "og:title", content: opts.title },
      { property: "og:description", content: opts.description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: OG_LOCALE[opts.idioma] },
      { property: "og:locale:alternate", content: OG_LOCALE[opts.idioma === "pt" ? "es" : "pt"] },
    ],
    scripts: (opts.jsonld ?? []).map((ld) => ({
      type: "application/ld+json",
      children: JSON.stringify(ld),
    })),
  };
}

export function headMarca(
  c: MarcaConfig,
  facet: FacetMarca,
  resumo: ResumoMarcaPublico,
  idioma: Idioma = "es",
) {
  const base = `/repuestos-${c.slug}`;
  const sufixo = " | AGRO PARTS";
  const pt = idioma === "pt";
  const region = REGIAO(idioma);
  if (facet.kind === "mant") {
    const titulo = pt ? facet.art.titulo_pt : facet.art.titulo_es;
    const resumen = pt ? facet.art.resumen_pt : facet.art.resumen_es;
    return montarHead({
      path: `${base}/mantenimiento/${facet.art.slug}`,
      title: `${titulo}${sufixo}`,
      description: resumen,
      idioma,
      jsonld: [
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: titulo,
          description: resumen,
          inLanguage: pt ? "pt-BR" : "es-UY",
          author: { "@type": "Organization", name: "AGRO PARTS" },
          publisher: { "@type": "Organization", name: "AGRO PARTS" },
        },
      ],
    });
  }
  const total =
    facet.kind === "sistema" ? contarSistemaM(facet.sistema, resumo.porCategoria) : resumo.total;
  if (facet.kind === "serie") {
    const rotulo = rotuloSerieI(facet.serie, idioma);
    return montarHead({
      path: `${base}/serie/${facet.serie.slug}`,
      title: `${PECA_CAP(idioma)} ${c.marca} ${rotulo} ${pt ? "no" : "en"} ${region}${sufixo}`,
      description: pt ? facet.serie.resumen_pt : facet.serie.resumen_es,
      idioma,
      jsonld: [
        ldStoreMarca({
          url: `${SITE_URL}${comPrefixo(`${base}/serie/${facet.serie.slug}`, idioma)}`,
          nome: `${PECA_CAP(idioma)} ${c.marca} ${rotulo}`,
          marca: c.marca,
          total,
          idioma,
        }),
      ],
    });
  }
  if (facet.kind === "modelo") {
    const m = facet.modelo;
    const faq = pt
      ? [
          {
            q: `Quais peças vocês têm para o ${c.marca} ${m.modelo}?`,
            a: `Na AGRO PARTS você encontra peças para o ${c.marca} ${m.modelo}: motor, transmissão, tração, hidráulica, direção, freios, embreagem, filtros, rolamentos e retentores, com código original. Se não achar a peça, fale no WhatsApp que a gente procura.`,
          },
          {
            q: `Como sei se a peça serve no meu ${m.modelo}?`,
            a: `Mande o código original da peça ou o número de série do trator e confirmamos a compatibilidade antes da compra. Um mesmo modelo pode ter variações conforme o ano.`,
          },
          {
            q: `Vocês enviam peças do ${m.modelo} para o Rio Grande do Sul?`,
            a: `Sim. Enviamos peças ${c.marca} para todo o RS, com nota fiscal e transportadora. Faça seu orçamento pelo WhatsApp e combinamos o envio.`,
          },
        ]
      : [
          {
            q: `¿Qué repuestos tienen para el ${c.marca} ${m.modelo}?`,
            a: `En AGRO PARTS conseguís repuestos para el ${c.marca} ${m.modelo}: motor, transmisión, tracción, hidráulica, dirección, frenos, embrague, filtros, rodamientos y sellos, con código original. Si no ves la pieza, cotizá por WhatsApp y la buscamos.`,
          },
          {
            q: `¿Cómo sé si la pieza sirve en mi ${m.modelo}?`,
            a: `Mandanos el código original de la pieza o el número de serie del tractor y te confirmamos la compatibilidad antes de comprar. Un mismo modelo puede tener variantes según el año.`,
          },
          {
            q: `¿Hacen envíos del ${m.modelo} a todo Uruguay?`,
            a: `Sí. Enviamos repuestos ${c.marca} a todo Uruguay. Cotizá por WhatsApp y coordinamos el envío a tu localidad.`,
          },
        ];
    return montarHead({
      path: `${base}/modelo/${m.slug}`,
      title: `${PECA_CAP(idioma)} ${c.marca} ${m.modelo} ${pt ? "no" : "en"} ${region}${sufixo}`,
      description: pt
        ? `Peças para o trator ${c.marca} ${m.modelo}${m.hp ? ` (${m.hp})` : ""}: motor, transmissão, tração, hidráulica, freios, embreagem e filtros com código original. Orçamento pelo WhatsApp. Enviamos para todo o RS.`
        : `Repuestos para el tractor ${c.marca} ${m.modelo}${m.hp ? ` (${m.hp})` : ""}: motor, transmisión, tracción, hidráulica, frenos, embrague y filtros con código original. Cotizá por WhatsApp. Envíos a todo Uruguay.`,
      idioma,
      jsonld: [
        ldStoreMarca({
          url: `${SITE_URL}${comPrefixo(`${base}/modelo/${m.slug}`, idioma)}`,
          nome: `${PECA_CAP(idioma)} ${c.marca} ${m.modelo}`,
          marca: c.marca,
          total,
          idioma,
        }),
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ],
    });
  }
  if (facet.kind === "sistema") {
    const nome = pt ? facet.sistema.pt : facet.sistema.es;
    return montarHead({
      path: `${base}/componente/${facet.sistema.slug}`,
      title: `${nome} ${c.marca} ${pt ? "no" : "en"} ${region}${sufixo}`,
      description: pt ? facet.sistema.resumen_pt : facet.sistema.resumen_es,
      idioma,
      jsonld: [
        ldStoreMarca({
          url: `${SITE_URL}${comPrefixo(`${base}/componente/${facet.sistema.slug}`, idioma)}`,
          nome: `${nome} ${c.marca}`,
          marca: c.marca,
          total,
          idioma,
        }),
      ],
    });
  }
  if (facet.kind === "local") {
    const l = facet.local;
    const titulo = `${PECA_CAP(idioma)} ${c.marca} en ${l.ciudad}, ${l.departamento}${sufixo}`;
    const desc = `Repuestos ${c.marca} en ${l.ciudad} (${l.departamento}): ${l.zona}. Piezas de motor, hidráulica, transmisión y filtros con código original para tractores ${c.marca}. Cotizá por WhatsApp y recibí en ${l.ciudad}.`;
    const urlAbs = `${SITE_URL}${comPrefixo(`${base}/${l.slug}`, "es")}`;
    return montarHead({
      path: `${base}/${l.slug}`,
      title: titulo,
      description: desc,
      idioma: "es",
      jsonld: [
        {
          "@context": "https://schema.org",
          "@type": "Store",
          name: `AGRO PARTS — Repuestos ${c.marca}`,
          description: desc,
          url: urlAbs,
          areaServed: { "@type": "City", name: `${l.ciudad}, ${l.departamento}, Uruguay` },
          brand: { "@type": "Brand", name: c.marca },
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: `¿Venden repuestos ${c.marca} en ${l.ciudad}?`,
              acceptedAnswer: {
                "@type": "Answer",
                text: `Sí. Enviamos repuestos ${c.marca} a ${l.ciudad} y todo ${l.departamento}. Buscá la pieza por código original o cotizá por WhatsApp; te confirmamos precio y disponibilidad.`,
              },
            },
            {
              "@type": "Question",
              name: `¿Cómo sé si el repuesto sirve para mi tractor ${c.marca}?`,
              acceptedAnswer: {
                "@type": "Answer",
                text: `Mandanos por WhatsApp el código original de la pieza o el modelo y número de serie del tractor. Te confirmamos la compatibilidad antes de comprar.`,
              },
            },
          ],
        },
      ],
    });
  }
  // hub
  return montarHead({
    path: base,
    title: pt
      ? `Peças ${c.marca} no Rio Grande do Sul — toda a linha${sufixo}`
      : `Repuestos ${c.marca} en Uruguay — toda la línea${sufixo}`,
    description: pt
      ? `Mais de ${nf(resumo.total, "pt")} peças ${c.marca} com código original: motor, transmissão, tração, hidráulica, freios e filtros. ${c.tagline_pt} Enviamos para todo o RS e orçamento pelo WhatsApp.`
      : `Más de ${nf(resumo.total)} repuestos ${c.marca} con código original: motor, transmisión, tracción, hidráulica, frenos y filtros. ${c.tagline_es} Envíos a todo Uruguay y cotización por WhatsApp.`,
    idioma,
    jsonld: [
      ldStoreMarca({
        url: `${SITE_URL}${comPrefixo(base, idioma)}`,
        nome: `${PECA_CAP(idioma)} ${c.marca}`,
        marca: c.marca,
        total: resumo.total,
        idioma,
      }),
    ],
  });
}
