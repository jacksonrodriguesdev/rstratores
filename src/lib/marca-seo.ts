// Engine reutilizável de SEO por marca de trator (espanhol, foco Uruguai). Segue o padrão comercial
// (docs/SEO_PADRAO_COMERCIAL.md). Cada marca entrega um MarcaConfig (dados curados) e as rotas +
// o componente PaginaMarcaSEO consomem este engine. Facetas: hub, série, modelo, componente e
// manutenção. Puro, exceto a server function de resumo.
import { createServerFn } from "@tanstack/react-start";
import { slugify } from "./seo-paginas";
import { ldStoreMarca } from "./seo-estandar";
import { PIEZAS_TRACTOR } from "./seo-estandar";

const nf = (n: number) => n.toLocaleString("es-UY");

// ---------------------------------------------------------------- Tipos de dados (por marca)
export type SerieM = {
  slug: string;
  rotulo: string;
  faixa: string;
  resumen_es: string;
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
  cats: string[]; // categorias exatas do banco (tabela agricolas) para a contagem
  prefixo?: boolean; // soma categorias que começam com cats[0] (colheitadeiras)
  busca?: string; // termo de busca para a loja quando é temático
  resumen_es: string;
};
export type SeccionMant = { h_es: string; p_es: string };
export type MantM = {
  slug: string;
  titulo_es: string;
  resumen_es: string;
  secciones: SeccionMant[];
};

export type MarcaConfig = {
  marca: string; // valor no banco (ex.: "Massey Ferguson")
  slug: string; // namespace de URL (ex.: "massey-ferguson" → /repuestos-massey-ferguson)
  cor: string; // cor do hero (hex)
  tagline_es: string; // linha curta sob o H1 do hub
  texto_seo_es: string; // parágrafo "Distribuidora..." específico da marca
  series: SerieM[];
  modelos: ModeloM[];
  sistemas: SistemaM[];
  mantenimiento: MantM[];
  piezas: string[];
};

export type ResumoMarcaPublico = {
  total: number;
  comFoto: number;
  porCategoria: Record<string, number>;
};

export type FacetMarca =
  | { kind: "hub" }
  | { kind: "serie"; serie: SerieM }
  | { kind: "modelo"; modelo: ModeloM }
  | { kind: "sistema"; sistema: SistemaM }
  | { kind: "mant"; art: MantM };

// ---------------------------------------------------------------- Helpers de construção de dados
export const M = (
  modelo: string,
  serie: string,
  extra: Partial<Omit<ModeloM, "slug" | "modelo" | "serie">> = {},
): ModeloM => ({ slug: slugify(modelo), modelo, serie, ...extra });

export const DISCLAIMER_ES =
  "Los intervalos varían según el modelo, el año y las condiciones de trabajo. Confirmá siempre los valores exactos en el manual del operador o con un concesionario.";

// Componentes padrão: mapeiam às categorias reais da tabela `agricolas` (iguais para toda marca).
export const SISTEMAS_PADRAO: SistemaM[] = [
  {
    slug: "motor",
    es: "Motor",
    cats: [],
    busca: "motor",
    resumen_es:
      "Piezas de motor: juntas, retenes, kits, bombas, culata, camisas, pistones y accesorios.",
  },
  {
    slug: "transmision-y-traccion",
    es: "Transmisión y tracción",
    cats: ["Engrenagens e Transmissão"],
    resumen_es:
      "Engranajes, ejes, piñones, coronas y piezas de caja de cambios y del eje delantero de tracción (MFWD).",
  },
  {
    slug: "hidraulica",
    es: "Hidráulica y dirección",
    cats: ["Hidráulica e Pneumática"],
    resumen_es:
      "Bombas hidráulicas, válvulas, cilindros, mangueras y piezas del sistema hidráulico y de dirección.",
  },
  {
    slug: "filtros",
    es: "Filtros",
    cats: ["Filtros"],
    resumen_es:
      "Filtros de aceite de motor, combustible, hidráulico, aire del motor y aire de cabina.",
  },
  {
    slug: "frenos-y-embragues",
    es: "Frenos y embragues",
    cats: ["Freios e Embreagens"],
    resumen_es:
      "Discos de freno, platos, kits de embrague, rodamientos de empuje y piezas del sistema de frenos.",
  },
  {
    slug: "electrica",
    es: "Eléctrica y sensores",
    cats: ["Elétrica e Sensores"],
    resumen_es:
      "Alternadores, motores de arranque, sensores, interruptores y componentes eléctricos.",
  },
  {
    slug: "estructura-y-suspension",
    es: "Estructura y suspensión",
    cats: ["Estrutura e Suspensão"],
    resumen_es: "Piezas de eje delantero, soportes, pivotes, bujes y estructura/suspensión.",
  },
  {
    slug: "sellos-y-juntas",
    es: "Sellos y juntas",
    cats: ["Vedações"],
    resumen_es:
      "Retenes, o-rings, juntas y sellos para motor, transmisión e hidráulica, con medida y código.",
  },
  {
    slug: "rodamientos",
    es: "Rodamientos y mancales",
    cats: ["Rolamentos e Mancais"],
    resumen_es: "Rodamientos, cojinetes y mancales para motor, transmisión, ruedas y cosechadora.",
  },
  {
    slug: "cosechadoras",
    es: "Cosechadoras",
    cats: ["Colheitadeiras"],
    prefixo: true,
    busca: "colheitadeira",
    resumen_es:
      "Piezas de cosechadora: plataforma, molinete, cribas, zarandas, cuchillas, dedos y caldeirería.",
  },
];

// Artigos de manutenção genéricos (parametrizados pela marca). Usados pelas marcas que não têm
// conteúdo específico próprio. Intervalos de referência da linha agrícola; sempre com ressalva.
export function mantenimientoGenerico(marca: string): MantM[] {
  return [
    {
      slug: "filtros-y-aceites",
      titulo_es: `Filtros y aceites ${marca}: cada cuántas horas cambiarlos`,
      resumen_es: `Guía de intervalos de cambio de filtros y aceites para tractores ${marca}, por horímetro.`,
      secciones: [
        {
          h_es: "Filtro y aceite de motor",
          p_es: "Primer cambio a las 100 horas y luego cada 250 horas (o según el aceite y el manual del modelo).",
        },
        {
          h_es: "Filtros de combustible",
          p_es: "Cambio cada 250 a 500 horas. En zonas con combustible sucio, revisá el separador de agua más seguido.",
        },
        {
          h_es: "Aceite y filtro hidráulico / transmisión",
          p_es: "Primer cambio a las 100 horas y después cada 750 a 1500 horas, con el aceite indicado.",
        },
        {
          h_es: "Filtros de aire",
          p_es: "Aire del motor: limpieza cada 250/500 horas. Aire de cabina: cada año o a las 1500 horas.",
        },
      ],
    },
    {
      slug: "mantenimiento-preventivo-por-horas",
      titulo_es: `Mantenimiento preventivo ${marca} por horas (horímetro)`,
      resumen_es: `El mantenimiento del tractor ${marca} se rige por el horímetro, no por el calendario. Checklist por franja de horas.`,
      secciones: [
        {
          h_es: "Cada día (10 h)",
          p_es: "Nivel de aceite y refrigerante, nivel hidráulico, presión de neumáticos, limpieza del radiador y vaciado del separador de agua.",
        },
        {
          h_es: "Cada 250 h",
          p_es: "Cambio de aceite y filtro de motor, revisión de correas, engrase de puntos y filtros de combustible.",
        },
        {
          h_es: "Cada 500 h",
          p_es: "Filtros de combustible, revisión de frenos y embrague, holguras y estado de mangueras hidráulicas.",
        },
        {
          h_es: "Cada 1000–1500 h",
          p_es: "Cambio de aceite hidráulico/transmisión y filtro, refrigerante, filtro de aire de cabina y ajuste de válvulas.",
        },
      ],
    },
    {
      slug: "motor-y-refrigeracion",
      titulo_es: `Cuidados del motor ${marca}: aceite, refrigeración y turbo`,
      resumen_es: `Buenas prácticas para alargar la vida del motor de tu tractor ${marca}.`,
      secciones: [
        {
          h_es: "Aceite correcto",
          p_es: "Usá la viscosidad y especificación indicadas por el fabricante; el aceite correcto estira el intervalo y protege el motor.",
        },
        {
          h_es: "Refrigeración",
          p_es: "Mantené la rejilla y el radiador limpios, el refrigerante en concentración correcta y revisá ventilador y mangueras.",
        },
        {
          h_es: "Turbo y admisión",
          p_es: "El filtro de aire tapado mata el turbo: respetá los intervalos y no apagues el motor caliente de golpe.",
        },
      ],
    },
  ];
}

// ---------------------------------------------------------------- Lookups e cálculos
export const acharSerie = (c: MarcaConfig, slug: string) => c.series.find((s) => s.slug === slug);
export const acharModelo = (c: MarcaConfig, slug: string) => c.modelos.find((m) => m.slug === slug);
export const acharSistema = (c: MarcaConfig, slug: string) =>
  c.sistemas.find((s) => s.slug === slug);
export const acharMant = (c: MarcaConfig, slug: string) =>
  c.mantenimiento.find((a) => a.slug === slug);
export const modelosDaSerieM = (c: MarcaConfig, serieSlug: string) =>
  c.modelos.filter((m) => m.serie === serieSlug);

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
    const [tot, cats] = await Promise.all([
      prisma.$queryRawUnsafe<{ total: bigint; comFoto: bigint }[]>(
        `SELECT COUNT(*) AS total, SUM(imagem_principal IS NOT NULL AND imagem_principal<>'') AS comFoto FROM agricolas WHERE marca=?`,
        data.marca,
      ),
      prisma.$queryRawUnsafe<{ categoria: string | null; c: bigint }[]>(
        `SELECT categoria, COUNT(*) AS c FROM agricolas WHERE marca=? GROUP BY categoria`,
        data.marca,
      ),
    ]);
    const porCategoria: Record<string, number> = {};
    for (const r of cats) if (r.categoria) porCategoria[r.categoria] = Number(r.c);
    const dados: ResumoMarcaPublico = {
      total: Number(tot[0]?.total || 0),
      comFoto: Number(tot[0]?.comFoto || 0),
      porCategoria,
    };
    cache.set(data.marca, { quando: Date.now(), dados });
    return dados;
  });

// ---------------------------------------------------------------- Montagem do <head> por faceta
export function headMarca(c: MarcaConfig, facet: FacetMarca, resumo: ResumoMarcaPublico) {
  const base = `/repuestos-${c.slug}`;
  const sufixo = " | AGRO PARTS";
  if (facet.kind === "mant") {
    return {
      path: `${base}/mantenimiento/${facet.art.slug}`,
      title: `${facet.art.titulo_es}${sufixo}`,
      description: facet.art.resumen_es,
      jsonld: [
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: facet.art.titulo_es,
          description: facet.art.resumen_es,
          inLanguage: "es",
          author: { "@type": "Organization", name: "AGRO PARTS" },
          publisher: { "@type": "Organization", name: "AGRO PARTS" },
        },
      ],
    };
  }
  const total =
    facet.kind === "sistema" ? contarSistemaM(facet.sistema, resumo.porCategoria) : resumo.total;
  if (facet.kind === "serie") {
    return {
      path: `${base}/serie/${facet.serie.slug}`,
      title: `Repuestos ${c.marca} ${facet.serie.rotulo} en Uruguay${sufixo}`,
      description: facet.serie.resumen_es,
      jsonld: [
        ldStoreMarca({
          url: `${base}/serie/${facet.serie.slug}`,
          nome: `Repuestos ${c.marca} ${facet.serie.rotulo}`,
          marca: c.marca,
          total,
        }),
      ],
    };
  }
  if (facet.kind === "modelo") {
    const m = facet.modelo;
    return {
      path: `${base}/modelo/${m.slug}`,
      title: `Repuestos ${c.marca} ${m.modelo} en Uruguay${sufixo}`,
      description: `Repuestos para el tractor ${c.marca} ${m.modelo}${m.hp ? ` (${m.hp})` : ""}: motor, transmisión, tracción, hidráulica, frenos, embrague y filtros con código original. Cotizá por WhatsApp. Envíos a todo Uruguay.`,
      jsonld: [
        ldStoreMarca({
          url: `${base}/modelo/${m.slug}`,
          nome: `Repuestos ${c.marca} ${m.modelo}`,
          marca: c.marca,
          total,
        }),
      ],
    };
  }
  if (facet.kind === "sistema") {
    return {
      path: `${base}/componente/${facet.sistema.slug}`,
      title: `${facet.sistema.es} ${c.marca} en Uruguay${sufixo}`,
      description: facet.sistema.resumen_es,
      jsonld: [
        ldStoreMarca({
          url: `${base}/componente/${facet.sistema.slug}`,
          nome: `${facet.sistema.es} ${c.marca}`,
          marca: c.marca,
          total,
        }),
      ],
    };
  }
  // hub
  return {
    path: base,
    title: `Repuestos ${c.marca} en Uruguay — toda la línea${sufixo}`,
    description: `Más de ${nf(resumo.total)} repuestos ${c.marca} con código original: motor, transmisión, tracción, hidráulica, frenos y filtros. ${c.tagline_es} Envíos a todo Uruguay y cotización por WhatsApp.`,
    jsonld: [
      ldStoreMarca({
        url: base,
        nome: `Repuestos ${c.marca}`,
        marca: c.marca,
        total: resumo.total,
      }),
    ],
  };
}
