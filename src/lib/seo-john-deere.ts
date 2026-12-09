// Sistema de SEO para tratores John Deere (espanhol, foco Uruguai). Dados curados: séries (linhas),
// modelos, sistemas/componentes (mapeados às categorias reais do banco em `agricolas`) e artigos de
// manutenção. Os modelos são lista curada porque o catálogo não tem aplicação por modelo de trator.
// Fontes dos intervalos de manutenção: tabelas oficiais John Deere América do Sul (5E, 6M, 6J) e
// guias de manutenção de tratores — sempre com a ressalva de confirmar no manual do modelo exato.
import { slugify } from "./seo-paginas";
import { LOCAIS_SEO, type LocalSeo } from "./locais-seo";

export const MARCA_JD = "John Deere";

// Cidades do Uruguai para links internos (reaproveita a base de locais).
export const LOCAIS_JD: LocalSeo[] = LOCAIS_SEO.filter((l) => l.pais === "UY");

// URL da loja já filtrada pela marca John Deere (+ categoria / busca opcionais).
export function urlJD(opts: { categoria?: string; q?: string } = {}): string {
  const p = new URLSearchParams();
  p.set("marca", MARCA_JD);
  if (opts.categoria) p.set("categoria", opts.categoria);
  if (opts.q) p.set("q", opts.q);
  return `/loja?${p.toString()}`;
}

// ---------------------------------------------------------------- Séries (linhas)
export type SerieJD = {
  slug: string;
  rotulo: string; // "Serie 6000 / 6J"
  faixa: string; // potência/posição
  resumen_es: string;
  resumen_pt: string;
};

export const SERIES_JD: SerieJD[] = [
  {
    slug: "serie-4000",
    rotulo: "Serie 4000 (clásicos)",
    faixa: "80–150 hp · décadas de 1970–80",
    resumen_es:
      "Los clásicos John Deere 4030, 4230, 4430 y 4630 que siguen trabajando en el campo uruguayo. Repuestos de motor, transmisión, hidráulica, embrague y frenos con código original.",
    resumen_pt:
      "Os clássicos John Deere 4030, 4230, 4430 e 4630 que seguem trabalhando. Peças de motor, transmissão, hidráulica, embreagem e freios com código original.",
  },
  {
    slug: "serie-5000",
    rotulo: "Serie 5000 (clásicos)",
    faixa: "tractores medianos · SLC-John Deere",
    resumen_es:
      "Tractores John Deere 5600, 5700, 5705 y 5725 fabricados por SLC-John Deere. Piezas de motor, transmisión, hidráulica, dirección y filtros.",
    resumen_pt:
      "Tratores John Deere 5600, 5700, 5705 e 5725 da SLC-John Deere. Peças de motor, transmissão, hidráulica, direção e filtros.",
  },
  {
    slug: "serie-5e",
    rotulo: "Serie 5E (compactos / utilitarios)",
    faixa: "60–90 hp · 5060E a 5090E",
    resumen_es:
      "La línea compacta 5E (5060E, 5070E, 5078E, 5080E, 5090E y 5080EN), ideal para ganadería, lechería y tareas de finca. Repuestos de motor PowerTech, transmisión, hidráulica y filtros.",
    resumen_pt:
      "A linha compacta 5E (5060E, 5070E, 5078E, 5080E, 5090E e 5080EN), ideal para pecuária e serviços de fazenda. Peças de motor PowerTech, transmissão, hidráulica e filtros.",
  },
  {
    slug: "serie-6000",
    rotulo: "Serie 6000 / 6J",
    faixa: "90–210 hp · los más usados",
    resumen_es:
      "La serie más popular: clásicos 6300, 6400, 6600, 6605, 6615 y la línea 6J de Montenegro (6100J a 6210J). Repuestos de motor, transmisión PowrQuad, hidráulica, embrague y electrónica.",
    resumen_pt:
      "A série mais popular: clássicos 6300, 6400, 6600, 6605, 6615 e a linha 6J de Montenegro (6100J a 6210J). Peças de motor, transmissão PowrQuad, hidráulica, embreagem e eletrônica.",
  },
  {
    slug: "serie-6m",
    rotulo: "Serie 6M",
    faixa: "135–210 hp · 6135M a 6210M",
    resumen_es:
      "Serie 6M (6135M, 6155M, 6170M, 6190M, 6210M) con motor PowerTech PSS y transmisión PowrQuad/AutoQuad. Repuestos de motor, transmisión, hidráulica, frenos y eléctrica.",
    resumen_pt:
      "Série 6M (6135M, 6155M, 6170M, 6190M, 6210M) com motor PowerTech PSS. Peças de motor, transmissão, hidráulica, freios e elétrica.",
  },
  {
    slug: "serie-7000",
    rotulo: "Serie 7000 / 7J",
    faixa: "150–240 hp · medianos-grandes",
    resumen_es:
      "Clásicos 7500, 7505, 7515, 7715 y 7815, más la línea 7J (7200J, 7215J, 7230J). Repuestos de motor PowerTech de 6 cilindros, transmisión, hidráulica y tracción.",
    resumen_pt:
      "Clássicos 7500, 7505, 7515, 7715 e 7815, mais a linha 7J (7200J, 7215J, 7230J). Peças de motor PowerTech 6 cilindros, transmissão, hidráulica e tração.",
  },
  {
    slug: "serie-8r",
    rotulo: "Serie 8R / 8RT / 8RX (grandes)",
    faixa: "230–410 hp · alta potencia",
    resumen_es:
      "Tractores grandes 8R, 8RT (orugas) y 8RX (orugas de 4 vías), más los clásicos 8295R, 8320R y 8335R. Repuestos de motor PowerTech de 9.0 L, transmisión e3, hidráulica y rodado.",
    resumen_pt:
      "Tratores grandes 8R, 8RT (esteira) e 8RX, mais os clássicos 8295R, 8320R e 8335R. Peças de motor PowerTech 9.0 L, transmissão, hidráulica e rodado.",
  },
  {
    slug: "serie-9r",
    rotulo: "Serie 9R / 9RX (máxima potencia)",
    faixa: "370–620 hp · gran escala",
    resumen_es:
      "Los tractores más potentes: 9R, 9RT y 9RX (incluido el 9420R) para siembra y labranza a gran escala. Repuestos de motor PowerTech de 13.5 L, transmisión, hidráulica y tren de rodaje.",
    resumen_pt:
      "Os tratores mais potentes: 9R, 9RT e 9RX (incluindo o 9420R) para grande escala. Peças de motor PowerTech 13.5 L, transmissão, hidráulica e rodado.",
  },
];
const SERIE_POR_SLUG = new Map(SERIES_JD.map((s) => [s.slug, s]));
export const seriePorSlug = (slug: string) => SERIE_POR_SLUG.get(slug);

// ---------------------------------------------------------------- Modelos
export type ModeloJD = {
  slug: string;
  modelo: string; // "6125J"
  serie: string; // slug da série
  hp?: string;
  motor?: string;
  nota_es?: string;
  nota_pt?: string;
};

const M = (
  modelo: string,
  serie: string,
  extra: Partial<Omit<ModeloJD, "slug" | "modelo" | "serie">> = {},
): ModeloJD => ({ slug: slugify(modelo), modelo, serie, ...extra });

export const MODELOS_JD: ModeloJD[] = [
  // Serie 4000
  M("4030", "serie-4000", { hp: "80 hp" }),
  M("4230", "serie-4000", { hp: "100 hp" }),
  M("4430", "serie-4000", { hp: "125 hp" }),
  M("4630", "serie-4000", { hp: "150 hp" }),
  // Serie 5000
  M("5600", "serie-5000"),
  M("5700", "serie-5000"),
  M("5705", "serie-5000"),
  M("5725", "serie-5000"),
  // Serie 5E
  M("5060E", "serie-5e", { hp: "60 hp" }),
  M("5070E", "serie-5e", { hp: "70 hp" }),
  M("5078E", "serie-5e", { hp: "78 hp" }),
  M("5080E", "serie-5e", { hp: "80 hp" }),
  M("5080EN", "serie-5e", { hp: "80 hp", nota_es: "versión angosta (frutícola)" }),
  M("5090E", "serie-5e", { hp: "90 hp" }),
  // Serie 6000 / 6J
  M("6300", "serie-6000"),
  M("6400", "serie-6000"),
  M("6500", "serie-6000"),
  M("6600", "serie-6000"),
  M("6605", "serie-6000"),
  M("6615", "serie-6000"),
  M("6100J", "serie-6000", { hp: "100 hp" }),
  M("6110J", "serie-6000", { hp: "110 hp" }),
  M("6115J", "serie-6000", { hp: "115 hp" }),
  M("6125J", "serie-6000", { hp: "125 hp", motor: "PowerTech 4045 · 4 cil." }),
  M("6130J", "serie-6000", { hp: "130 hp" }),
  M("6135J", "serie-6000", { hp: "135 hp" }),
  M("6145J", "serie-6000", { hp: "145 hp" }),
  M("6150J", "serie-6000", { hp: "150 hp" }),
  M("6155J", "serie-6000", { hp: "155 hp" }),
  M("6210J", "serie-6000", { hp: "210 hp", motor: "6 cil." }),
  // Serie 6M
  M("6135M", "serie-6m", { hp: "135 hp" }),
  M("6155M", "serie-6m", { hp: "155 hp" }),
  M("6170M", "serie-6m", { hp: "170 hp" }),
  M("6190M", "serie-6m", { hp: "190 hp" }),
  M("6210M", "serie-6m", { hp: "210 hp" }),
  // Serie 7000 / 7J
  M("7500", "serie-7000"),
  M("7505", "serie-7000"),
  M("7515", "serie-7000"),
  M("7715", "serie-7000"),
  M("7815", "serie-7000"),
  M("7200J", "serie-7000", { hp: "200 hp" }),
  M("7215J", "serie-7000", { hp: "237 hp", motor: "PowerTech 6.8 · 6 cil." }),
  M("7230J", "serie-7000", { hp: "230 hp" }),
  // Serie 8R
  M("8295R", "serie-8r", { hp: "295 hp" }),
  M("8320R", "serie-8r", { hp: "320 hp" }),
  M("8335R", "serie-8r", { hp: "335 hp" }),
  M("8R 230", "serie-8r", { hp: "230 hp" }),
  M("8R 280", "serie-8r", { hp: "280 hp" }),
  M("8R 310", "serie-8r", { hp: "310 hp" }),
  M("8R 340", "serie-8r", { hp: "340 hp" }),
  M("8R 370", "serie-8r", { hp: "370 hp" }),
  M("8R 410", "serie-8r", { hp: "410 hp" }),
  M("8RT 340", "serie-8r", { hp: "340 hp", nota_es: "oruga" }),
  // Serie 9R
  M("9420R", "serie-9r", { hp: "420 hp" }),
  M("9R 390", "serie-9r", { hp: "390 hp" }),
  M("9R 440", "serie-9r", { hp: "440 hp" }),
  M("9R 540", "serie-9r", { hp: "540 hp" }),
  M("9RX 640", "serie-9r", { hp: "640 hp", nota_es: "oruga 4 vías" }),
];
const MODELO_POR_SLUG = new Map(MODELOS_JD.map((m) => [m.slug, m]));
export const modeloPorSlug = (slug: string) => MODELO_POR_SLUG.get(slug);
export const modelosDaSerie = (serieSlug: string) =>
  MODELOS_JD.filter((m) => m.serie === serieSlug);

// ---------------------------------------------------------------- Sistemas / componentes
export type SistemaJD = {
  slug: string;
  es: string;
  pt: string;
  // Categorias exatas do banco (tabela agricolas) para somar a contagem. Se vazio, é temático.
  cats: string[];
  prefixo?: boolean; // soma todas as categorias que começam com cats[0] (colheitadeiras)
  busca?: string; // termo de busca para a loja quando não há categoria
  resumen_es: string;
  resumen_pt: string;
};

export const SISTEMAS_JD: SistemaJD[] = [
  {
    slug: "motor",
    es: "Motor PowerTech",
    pt: "Motor PowerTech",
    cats: [],
    busca: "motor",
    resumen_es:
      "Piezas de motor para John Deere: juntas, retenes, kits, bombas, culata, camisas, pistones y accesorios de los motores PowerTech de 4 y 6 cilindros.",
    resumen_pt:
      "Peças de motor John Deere: juntas, retentores, kits, bombas, cabeçote, camisas, pistões e acessórios dos motores PowerTech de 4 e 6 cilindros.",
  },
  {
    slug: "transmision-y-traccion",
    es: "Transmisión y tracción",
    pt: "Transmissão e tração",
    cats: ["Engrenagens e Transmissão"],
    resumen_es:
      "Engranajes, ejes, piñones, coronas y piezas de caja PowrQuad / AutoQuad y del eje delantero de tracción (MFWD) para toda la línea John Deere.",
    resumen_pt:
      "Engrenagens, eixos, pinhões, coroas e peças de caixa PowrQuad / AutoQuad e do eixo dianteiro de tração (MFWD) de toda a linha John Deere.",
  },
  {
    slug: "hidraulica",
    es: "Hidráulica y dirección",
    pt: "Hidráulica e direção",
    cats: ["Hidráulica e Pneumática"],
    resumen_es:
      "Bombas hidráulicas, válvulas, cilindros, mangueras y piezas del sistema hidráulico y de dirección asistida John Deere.",
    resumen_pt:
      "Bombas hidráulicas, válvulas, cilindros, mangueiras e peças do sistema hidráulico e de direção John Deere.",
  },
  {
    slug: "filtros",
    es: "Filtros",
    pt: "Filtros",
    cats: ["Filtros"],
    resumen_es:
      "Filtros de aceite de motor, combustible, hidráulico, aire del motor y aire de cabina para tractores y cosechadoras John Deere.",
    resumen_pt:
      "Filtros de óleo de motor, combustível, hidráulico, ar do motor e ar da cabine para tratores e colheitadeiras John Deere.",
  },
  {
    slug: "frenos-y-embragues",
    es: "Frenos y embragues",
    pt: "Freios e embreagens",
    cats: ["Freios e Embreagens"],
    resumen_es:
      "Discos de freno, platos, kits de embrague, rodamientos de empuje y piezas del sistema de frenos John Deere.",
    resumen_pt:
      "Discos de freio, platôs, kits de embreagem, rolamentos de encosto e peças do sistema de freios John Deere.",
  },
  {
    slug: "electrica",
    es: "Eléctrica y sensores",
    pt: "Elétrica e sensores",
    cats: ["Elétrica e Sensores"],
    resumen_es:
      "Alternadores, motores de arranque, sensores, interruptores y componentes eléctricos para tractores John Deere.",
    resumen_pt:
      "Alternadores, motores de partida, sensores, chaves e componentes elétricos para tratores John Deere.",
  },
  {
    slug: "direccion-y-suspension",
    es: "Estructura y suspensión",
    pt: "Estrutura e suspensão",
    cats: ["Estrutura e Suspensão"],
    resumen_es:
      "Piezas de eje delantero, soportes, pivotes, bujes y estructura/suspensión para la línea John Deere.",
    resumen_pt:
      "Peças de eixo dianteiro, suportes, pivôs, buchas e estrutura/suspensão da linha John Deere.",
  },
  {
    slug: "sellos-y-juntas",
    es: "Sellos y juntas",
    pt: "Vedações e juntas",
    cats: ["Vedações"],
    resumen_es:
      "Retenes, o-rings, juntas y sellos para motor, transmisión e hidráulica John Deere, con medida y código original.",
    resumen_pt:
      "Retentores, o-rings, juntas e vedações para motor, transmissão e hidráulica John Deere, com medida e código original.",
  },
  {
    slug: "rodamientos",
    es: "Rodamientos y mancales",
    pt: "Rolamentos e mancais",
    cats: ["Rolamentos e Mancais"],
    resumen_es:
      "Rodamientos, cojinetes y mancales para motor, transmisión, ruedas y cosechadora John Deere.",
    resumen_pt:
      "Rolamentos, mancais e buchas para motor, transmissão, rodas e colheitadeira John Deere.",
  },
  {
    slug: "cosechadoras",
    es: "Cosechadoras",
    pt: "Colheitadeiras",
    cats: ["Colheitadeiras"],
    prefixo: true,
    busca: "colheitadeira",
    resumen_es:
      "Piezas de cosechadora John Deere: plataforma, molinete, cribas, zarandas, cuchillas, dedos y piezas de caldeirería y estampado.",
    resumen_pt:
      "Peças de colheitadeira John Deere: plataforma, molinete, peneiras, facas, dedos e peças de caldeiraria e estamparia.",
  },
];
const SISTEMA_POR_SLUG = new Map(SISTEMAS_JD.map((s) => [s.slug, s]));
export const sistemaPorSlug = (slug: string) => SISTEMA_POR_SLUG.get(slug);

// URL da loja para um sistema (categoria exata, ou busca quando é temático/colheitadeiras).
export function urlSistema(s: SistemaJD): string {
  if (!s.prefixo && s.cats[0]) return urlJD({ categoria: s.cats[0] });
  return urlJD({ q: s.busca });
}

// Conta um sistema a partir do resumo (porCategoria).
export function contarSistema(s: SistemaJD, porCategoria: Record<string, number>): number {
  if (s.prefixo && s.cats[0]) {
    let n = 0;
    for (const [k, v] of Object.entries(porCategoria)) if (k.startsWith(s.cats[0])) n += v;
    return n;
  }
  return s.cats.reduce((acc, c) => acc + (porCategoria[c] ?? 0), 0);
}

// Piezas long-tail más buscadas (para links à loja).
export const PIEZAS_JD = [
  "kit de junta de motor",
  "bomba hidráulica",
  "filtro de aceite",
  "filtro de combustible",
  "disco de embrague",
  "reten de cigüeñal",
  "bomba de agua",
  "turbina / turbo",
  "pistón y camisa",
  "corona y piñón",
  "cardán",
  "alternador",
];

// ---------------------------------------------------------------- Manutenção (artigos)
export type SeccionMant = { h_es: string; h_pt: string; p_es: string; p_pt: string };
export type MantenimientoJD = {
  slug: string;
  titulo_es: string;
  titulo_pt: string;
  resumen_es: string;
  resumen_pt: string;
  secciones: SeccionMant[];
};

const DISCLAIMER_ES =
  "Los intervalos varían según el modelo, el año y las condiciones de trabajo. Confirmá siempre los valores exactos en el manual del operador de tu John Deere o con un concesionario.";
const DISCLAIMER_PT =
  "Os intervalos variam conforme o modelo, o ano e as condições de trabalho. Confirme sempre os valores exatos no manual do operador do seu John Deere ou com um concessionário.";

export const MANTENIMIENTO_JD: MantenimientoJD[] = [
  {
    slug: "filtros-y-aceites",
    titulo_es: "Filtros y aceites John Deere: cada cuántas horas cambiarlos",
    titulo_pt: "Filtros e óleos John Deere: a cada quantas horas trocar",
    resumen_es:
      "Guía de intervalos de cambio de filtros y aceites para tractores John Deere, según las tablas de servicio de las líneas 5E, 6J y 6M para América del Sur.",
    resumen_pt:
      "Guia de intervalos de troca de filtros e óleos para tratores John Deere, conforme as tabelas de serviço das linhas 5E, 6J e 6M para a América do Sul.",
    secciones: [
      {
        h_es: "Filtro de aceite de motor",
        h_pt: "Filtro de óleo do motor",
        p_es: "Primera vez a las 100 horas. Luego cada 250 horas si no usás aceite John Deere Plus-50™ II, o cada 500 horas si lo usás (líneas 6M y similares).",
        p_pt: "Primeira vez às 100 horas. Depois a cada 250 horas sem óleo John Deere Plus-50™ II, ou a cada 500 horas com ele (linhas 6M e similares).",
      },
      {
        h_es: "Filtros de combustible",
        h_pt: "Filtros de combustível",
        p_es: "Cambio cada 250 y 500 horas. En zonas con combustible sucio, revisá el separador de agua más seguido.",
        p_pt: "Troca a cada 250 e 500 horas. Em regiões com combustível sujo, verifique o separador de água com mais frequência.",
      },
      {
        h_es: "Filtro de aceite hidráulico / transmisión",
        h_pt: "Filtro de óleo hidráulico / transmissão",
        p_es: "Primera vez a las 100 horas y después cada 750 y 1500 horas (líneas 5E y 6J).",
        p_pt: "Primeira vez às 100 horas e depois a cada 750 e 1500 horas (linhas 5E e 6J).",
      },
      {
        h_es: "Filtro de aire de cabina",
        h_pt: "Filtro de ar da cabine",
        p_es: "Cada año o a las 1500 horas, lo que ocurra primero. El filtro de aire del motor se limpia a las 250/500 horas.",
        p_pt: "A cada ano ou às 1500 horas, o que vier primeiro. O filtro de ar do motor é limpo a cada 250/500 horas.",
      },
    ],
  },
  {
    slug: "mantenimiento-preventivo-por-horas",
    titulo_es: "Mantenimiento preventivo por horas: guía por horímetro",
    titulo_pt: "Manutenção preventiva por horas: guia pelo horímetro",
    resumen_es:
      "El mantenimiento del tractor se rige por el horímetro, no por el calendario. Checklist de qué revisar en cada franja de horas.",
    resumen_pt:
      "A manutenção do trator é regida pelo horímetro, não pelo calendário. Checklist do que revisar em cada faixa de horas.",
    secciones: [
      {
        h_es: "Cada día (10 horas)",
        h_pt: "Todo dia (10 horas)",
        p_es: "Nivel de aceite de motor y refrigerante, nivel de aceite hidráulico, presión de neumáticos, limpieza de la rejilla del radiador y vaciado del separador de agua del combustible.",
        p_pt: "Nível de óleo do motor e líquido de arrefecimento, nível de óleo hidráulico, pressão dos pneus, limpeza da grade do radiador e dreno do separador de água do combustível.",
      },
      {
        h_es: "Cada 250 horas",
        h_pt: "A cada 250 horas",
        p_es: "Cambio de aceite y filtro de motor, revisión de correas, engrase de puntos, filtros de combustible y nivel de electrolito de la batería.",
        p_pt: "Troca de óleo e filtro do motor, revisão de correias, lubrificação de pontos, filtros de combustível e nível da bateria.",
      },
      {
        h_es: "Cada 500 horas",
        h_pt: "A cada 500 horas",
        p_es: "Filtros de combustible, revisión de frenos y embrague, holguras y estado de mangueras hidráulicas.",
        p_pt: "Filtros de combustível, revisão de freios e embreagem, folgas e estado das mangueiras hidráulicas.",
      },
      {
        h_es: "Cada 1000–1500 horas",
        h_pt: "A cada 1000–1500 horas",
        p_es: "Cambio de aceite hidráulico/transmisión y su filtro, refrigerante, filtro de aire de cabina y ajuste de válvulas del motor.",
        p_pt: "Troca de óleo hidráulico/transmissão e filtro, líquido de arrefecimento, filtro de ar da cabine e ajuste de válvulas do motor.",
      },
    ],
  },
  {
    slug: "motor-powertech",
    titulo_es: "Cuidados del motor PowerTech John Deere",
    titulo_pt: "Cuidados do motor PowerTech John Deere",
    resumen_es:
      "Buenas prácticas para alargar la vida del motor PowerTech de 4 y 6 cilindros: aceite, refrigerante, turbo y combustible.",
    resumen_pt:
      "Boas práticas para prolongar a vida do motor PowerTech de 4 e 6 cilindros: óleo, arrefecimento, turbo e combustível.",
    secciones: [
      {
        h_es: "Aceite correcto",
        h_pt: "Óleo correto",
        p_es: "Usá aceite John Deere Plus-50™ II o equivalente de la viscosidad indicada: permite estirar el intervalo de cambio y protege mejor el motor.",
        p_pt: "Use óleo John Deere Plus-50™ II ou equivalente na viscosidade indicada: permite estender o intervalo de troca e protege melhor o motor.",
      },
      {
        h_es: "Refrigeración",
        h_pt: "Arrefecimento",
        p_es: "Mantené la rejilla y el radiador limpios, el refrigerante en concentración correcta y revisá el ventilador y las mangueras.",
        p_pt: "Mantenha a grade e o radiador limpos, o líquido na concentração correta e verifique o ventilador e as mangueiras.",
      },
      {
        h_es: "Turbo y admisión",
        h_pt: "Turbo e admissão",
        p_es: "El filtro de aire tapado mata el turbo: respetá los intervalos y nunca dejes el motor a full carga en frío ni lo apagues caliente de golpe.",
        p_pt: "Filtro de ar entupido mata o turbo: respeite os intervalos e nunca deixe o motor em carga total a frio nem desligue quente de repente.",
      },
    ],
  },
  {
    slug: "transmision-powrquad",
    titulo_es: "Transmisión PowrQuad y embrague: mantenimiento",
    titulo_pt: "Transmissão PowrQuad e embreagem: manutenção",
    resumen_es:
      "Cómo cuidar la transmisión PowrQuad / AutoQuad y el embrague de tu John Deere y detectar el desgaste a tiempo.",
    resumen_pt:
      "Como cuidar da transmissão PowrQuad / AutoQuad e da embreagem do seu John Deere e detectar o desgaste a tempo.",
    secciones: [
      {
        h_es: "Aceite y filtro",
        h_pt: "Óleo e filtro",
        p_es: "El aceite de transmisión/hidráulico es el mismo sistema: respetá el cambio a las 750/1500 horas y usá el aceite Hy-Gard indicado.",
        p_pt: "O óleo de transmissão/hidráulico é o mesmo sistema: respeite a troca a 750/1500 horas e use o óleo Hy-Gard indicado.",
      },
      {
        h_es: "Señales de desgaste del embrague",
        h_pt: "Sinais de desgaste da embreagem",
        p_es: "Patinaje en carga, olor a quemado o pedal duro: conviene revisar disco, plato y rodamiento antes de que dañe el volante.",
        p_pt: "Patinagem em carga, cheiro de queimado ou pedal duro: revise disco, platô e rolamento antes de danificar o volante.",
      },
    ],
  },
  {
    slug: "sistema-hidraulico",
    titulo_es: "Sistema hidráulico y dirección: revisión",
    titulo_pt: "Sistema hidráulico e direção: revisão",
    resumen_es:
      "El sistema hidráulico mueve el levante, la dirección y los implementos. Qué revisar para evitar fallas caras.",
    resumen_pt:
      "O sistema hidráulico move o levante, a direção e os implementos. O que revisar para evitar falhas caras.",
    secciones: [
      {
        h_es: "Aceite y filtro",
        h_pt: "Óleo e filtro",
        p_es: "Controlá el nivel en frío y cambiá aceite y filtro en el intervalo (primera vez 100 h, luego 750/1500 h). El aceite sucio arruina la bomba.",
        p_pt: "Controle o nível a frio e troque óleo e filtro no intervalo (1ª vez 100 h, depois 750/1500 h). Óleo sujo destrói a bomba.",
      },
      {
        h_es: "Fugas y mangueras",
        h_pt: "Vazamentos e mangueiras",
        p_es: "Revisá mangueras, acoples rápidos y cilindros: una fuga baja la fuerza de levante y contamina el sistema.",
        p_pt: "Revise mangueiras, engates rápidos e cilindros: um vazamento reduz a força de levante e contamina o sistema.",
      },
    ],
  },
];
const MANT_POR_SLUG = new Map(MANTENIMIENTO_JD.map((m) => [m.slug, m]));
export const mantenimientoPorSlug = (slug: string) => MANT_POR_SLUG.get(slug);
export { DISCLAIMER_ES, DISCLAIMER_PT };
