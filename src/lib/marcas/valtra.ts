// Config Valtra (e Valmet) para o engine de SEO por marca. Clássicos Valmet + séries BM/BH/BT/A/S.
import {
  M,
  SISTEMAS_PADRAO,
  piezasPadrao,
  mantenimientoGenerico,
  type MarcaConfig,
} from "../marca-seo";
import { LOCAIS_VALTRA } from "./valtra-locais";

export const VALTRA: MarcaConfig = {
  marca: "Valtra",
  slug: "valtra",
  cor: "#17458f",
  tagline_es: "Clásicos Valmet y las series BM, BH, BT, A y S, con motor Sisu / AGCO Power.",
  tagline_pt: "Clássicos Valmet e as séries BM, BH, BT, A e S, com motor Sisu / AGCO Power.",
  texto_seo_es:
    "En AGRO PARTS trabajamos repuestos Valtra y Valmet para toda la línea: los clásicos Valmet 685, 785, 885 y 985, las series BM, BH y BT, y las series A y S. Motor Sisu / AGCO Power, transmisión, hidráulica, dirección, frenos, embrague, filtros, rodamientos y sellos — cada repuesto con su código original para que cotices rápido y sin errores. Micro-exportación desde Chuy con 0% de arancel Mercosur y entrega a todo Uruguay.",
  texto_seo_pt:
    "Na AGRO PARTS trabalhamos com peças Valtra e Valmet para toda a linha: os clássicos Valmet 685, 785, 885 e 985, as séries BM, BH e BT, e as séries A e S. Motor Sisu / AGCO Power, transmissão, hidráulica, direção, freios, embreagem, filtros, rolamentos e retentores — cada peça com o código original para você orçar rápido e sem erro. Atendemos produtores de todo o Rio Grande do Sul, com nota fiscal e envio por transportadora.",
  series: [
    {
      slug: "valmet",
      rotulo: "Valmet (clásicos)",
      faixa: "685 · 785 · 885 · 985",
      resumen_es:
        "Los clásicos Valmet 685, 785, 885 y 985 que siguen trabajando en Uruguay. Repuestos de motor, transmisión, hidráulica, embrague y frenos con código original.",
      resumen_pt:
        "Os clássicos Valmet 685, 785, 885 e 985 que seguem trabalhando no RS. Peças de motor, transmissão, hidráulica, embreagem e freios com código original.",
    },
    {
      slug: "serie-bm",
      rotulo: "Serie BM",
      faixa: "100–135 hp",
      resumen_es:
        "Serie BM (BM100, BM110, BM115, BM120, BM125, BM135): de las más vendidas en su potencia. Repuestos de motor, transmisión, hidráulica y embrague.",
      resumen_pt:
        "Série BM (BM100, BM110, BM115, BM120, BM125, BM135): das mais vendidas na sua potência. Peças de motor, transmissão, hidráulica e embreagem.",
    },
    {
      slug: "serie-bh",
      rotulo: "Serie BH",
      faixa: "140–205 hp",
      resumen_es:
        "Serie BH (BH140, BH160, BH180, BH205): mayor potencia. Repuestos de motor, transmisión, hidráulica y tracción.",
      resumen_pt:
        "Série BH (BH140, BH160, BH180, BH205): maior potência. Peças de motor, transmissão, hidráulica e tração.",
    },
    {
      slug: "serie-bt",
      rotulo: "Serie BT",
      faixa: "150–210 hp",
      resumen_es:
        "Serie BT (BT150, BT170, BT190, BT210), fabricada en Brasil. Repuestos de motor, transmisión, hidráulica y frenos.",
      resumen_pt:
        "Série BT (BT150, BT170, BT190, BT210), fabricada no Brasil. Peças de motor, transmissão, hidráulica e freios.",
    },
    {
      slug: "serie-a",
      rotulo: "Serie A",
      faixa: "75–110 hp · utilitarios",
      resumen_es:
        "Serie A (A550, A750, A850, A950, A990): utilitarios para ganadería y finca. Repuestos de motor, transmisión, hidráulica y filtros.",
      resumen_pt:
        "Série A (A550, A750, A850, A950, A990): utilitários para pecuária e propriedade. Peças de motor, transmissão, hidráulica e filtros.",
    },
    {
      slug: "serie-s",
      rotulo: "Serie S",
      faixa: "345–425 hp · grandes",
      resumen_es:
        "Serie S (S346, S376, S416): alta potencia. Repuestos de motor, transmisión, hidráulica y rodado.",
      resumen_pt:
        "Série S (S346, S376, S416): alta potência. Peças de motor, transmissão, hidráulica e rodado.",
    },
  ],
  modelos: [
    M("685", "valmet"),
    M("785", "valmet"),
    M("885", "valmet"),
    M("985", "valmet"),
    M("BM100", "serie-bm", { hp: "100 hp" }),
    M("BM110", "serie-bm", { hp: "110 hp" }),
    M("BM115", "serie-bm", { hp: "115 hp" }),
    M("BM120", "serie-bm", { hp: "120 hp" }),
    M("BM125", "serie-bm", { hp: "125 hp" }),
    M("BM135", "serie-bm", { hp: "135 hp" }),
    M("BH140", "serie-bh", { hp: "140 hp" }),
    M("BH160", "serie-bh", { hp: "160 hp" }),
    M("BH180", "serie-bh", { hp: "180 hp" }),
    M("BH205", "serie-bh", { hp: "205 hp" }),
    M("BT150", "serie-bt", { hp: "150 hp" }),
    M("BT170", "serie-bt", { hp: "170 hp" }),
    M("BT190", "serie-bt", { hp: "190 hp" }),
    M("BT210", "serie-bt", { hp: "210 hp" }),
    M("A550", "serie-a", { hp: "75 hp" }),
    M("A750", "serie-a", { hp: "78 hp" }),
    M("A850", "serie-a", { hp: "85 hp" }),
    M("A950", "serie-a", { hp: "99 hp" }),
    M("A990", "serie-a", { hp: "110 hp" }),
    M("S346", "serie-s", { hp: "350 hp" }),
    M("S376", "serie-s", { hp: "385 hp" }),
    M("S416", "serie-s", { hp: "425 hp" }),
  ],
  sistemas: SISTEMAS_PADRAO,
  locais: LOCAIS_VALTRA,
  mantenimiento: mantenimientoGenerico("Valtra"),
  piezas: piezasPadrao(),
};
