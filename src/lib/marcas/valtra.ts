// Config Valtra (e Valmet) para o engine de SEO por marca. Clássicos Valmet + séries BM/BH/BT/A/S.
import {
  M,
  SISTEMAS_PADRAO,
  piezasPadrao,
  mantenimientoGenerico,
  type MarcaConfig,
} from "../marca-seo";

export const VALTRA: MarcaConfig = {
  marca: "Valtra",
  slug: "valtra",
  cor: "#17458f",
  tagline_es: "Clásicos Valmet y las series BM, BH, BT, A y S, con motor Sisu / AGCO Power.",
  texto_seo_es:
    "En AGRO PARTS trabajamos repuestos Valtra y Valmet para toda la línea: los clásicos Valmet 685, 785, 885 y 985, las series BM, BH y BT, y las series A y S. Motor Sisu / AGCO Power, transmisión, hidráulica, dirección, frenos, embrague, filtros, rodamientos y sellos — cada repuesto con su código original para que cotices rápido y sin errores. Micro-exportación desde Chuy con 0% de arancel Mercosur y entrega a todo Uruguay.",
  series: [
    {
      slug: "valmet",
      rotulo: "Valmet (clásicos)",
      faixa: "685 · 785 · 885 · 985",
      resumen_es:
        "Los clásicos Valmet 685, 785, 885 y 985 que siguen trabajando en Uruguay. Repuestos de motor, transmisión, hidráulica, embrague y frenos con código original.",
    },
    {
      slug: "serie-bm",
      rotulo: "Serie BM",
      faixa: "100–135 hp",
      resumen_es:
        "Serie BM (BM100, BM110, BM115, BM120, BM125, BM135): de las más vendidas en su potencia. Repuestos de motor, transmisión, hidráulica y embrague.",
    },
    {
      slug: "serie-bh",
      rotulo: "Serie BH",
      faixa: "140–205 hp",
      resumen_es:
        "Serie BH (BH140, BH160, BH180, BH205): mayor potencia. Repuestos de motor, transmisión, hidráulica y tracción.",
    },
    {
      slug: "serie-bt",
      rotulo: "Serie BT",
      faixa: "150–210 hp",
      resumen_es:
        "Serie BT (BT150, BT170, BT190, BT210), fabricada en Brasil. Repuestos de motor, transmisión, hidráulica y frenos.",
    },
    {
      slug: "serie-a",
      rotulo: "Serie A",
      faixa: "75–110 hp · utilitarios",
      resumen_es:
        "Serie A (A550, A750, A850, A950, A990): utilitarios para ganadería y finca. Repuestos de motor, transmisión, hidráulica y filtros.",
    },
    {
      slug: "serie-s",
      rotulo: "Serie S",
      faixa: "345–425 hp · grandes",
      resumen_es:
        "Serie S (S346, S376, S416): alta potencia. Repuestos de motor, transmisión, hidráulica y rodado.",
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
  mantenimiento: mantenimientoGenerico("Valtra"),
  piezas: piezasPadrao(),
};
