// Config Massey Ferguson para o engine de SEO por marca. Massey é a marca de maior oferta publicada
// no Uruguai. Modelos curados (clássicos 200/4200 + linhas atuais), manutenção genérica.
import {
  M,
  SISTEMAS_PADRAO,
  piezasPadrao,
  mantenimientoGenerico,
  type MarcaConfig,
} from "../marca-seo";
import { LOCAIS_MASSEY } from "./massey-ferguson-locais";

export const MASSEY_FERGUSON: MarcaConfig = {
  marca: "Massey Ferguson",
  slug: "massey-ferguson",
  cor: "#b11116",
  tagline_es:
    "Clásicos 265, 275 y 290, línea 4200/4700 y las series 5400, 6300 y 7100, con motor y transmisión Massey.",
  tagline_pt:
    "Clássicos 265, 275 e 290, linha 4200/4700 e as séries 5400, 6300 e 7100, com motor e transmissão Massey.",
  texto_seo_es:
    "En AGRO PARTS trabajamos repuestos Massey Ferguson para toda la línea usada en el campo uruguayo: los clásicos de la serie 200 (265, 275, 283, 290, 297), la serie 4200 (4275, 4283, 4290, 4292), la línea compacta 4700 y las series 5400, 6300 y 7100. Piezas de motor, transmisión, hidráulica, dirección, frenos, embrague, filtros, rodamientos y sellos — cada repuesto con su código original para que cotices rápido y sin errores. Micro-exportación desde Chuy con 0% de arancel Mercosur y entrega a todo Uruguay.",
  texto_seo_pt:
    "Na AGRO PARTS trabalhamos com peças Massey Ferguson para toda a linha usada no campo gaúcho: os clássicos da série 200 (265, 275, 283, 290, 297), a série 4200 (4275, 4283, 4290, 4292), a linha compacta 4700 e as séries 5400, 6300 e 7100. Peças de motor, transmissão, hidráulica, direção, freios, embreagem, filtros, rolamentos e retentores — cada peça com o código original para você orçar rápido e sem erro. Atendemos produtores de todo o Rio Grande do Sul, com nota fiscal e envio por transportadora.",
  series: [
    {
      slug: "serie-200",
      rotulo: "Serie 200 (clásicos)",
      faixa: "50–90 hp · los más usados",
      resumen_es:
        "Los clásicos Massey Ferguson 265, 275, 283, 290, 292, 296, 297 y 299 que siguen trabajando en Uruguay. Repuestos de motor Perkins, transmisión, hidráulica, embrague y frenos con código original.",
      resumen_pt:
        "Os clássicos Massey Ferguson 265, 275, 283, 290, 292, 296, 297 e 299 que seguem trabalhando no RS. Peças de motor Perkins, transmissão, hidráulica, embreagem e freios com código original.",
    },
    {
      slug: "serie-4200",
      rotulo: "Serie 4200",
      faixa: "75–110 hp",
      resumen_es:
        "Serie 4200 (4275, 4283, 4290, 4292, 4297, 4299): una de las más vendidas. Repuestos de motor, transmisión, hidráulica, frenos y embrague con código original.",
      resumen_pt:
        "Série 4200 (4275, 4283, 4290, 4292, 4297, 4299): uma das mais vendidas. Peças de motor, transmissão, hidráulica, freios e embreagem com código original.",
    },
    {
      slug: "serie-4700",
      rotulo: "Serie 4700 / 4400",
      faixa: "75–110 hp · actuales",
      resumen_es:
        "Línea compacta y utilitaria 4400/4700 (4408, 4409, 4707, 4708, 4709). Repuestos de motor, transmisión, hidráulica y filtros.",
      resumen_pt:
        "Linha compacta e utilitária 4400/4700 (4408, 4409, 4707, 4708, 4709). Peças de motor, transmissão, hidráulica e filtros.",
    },
    {
      slug: "serie-5400",
      rotulo: "Serie 5400 / 5600",
      faixa: "85–130 hp",
      resumen_es:
        "Series 5400 y 5600 (5425, 5435, 5445, 5650, 5660): tractores medianos. Repuestos de motor, transmisión, hidráulica, frenos y embrague.",
      resumen_pt:
        "Séries 5400 e 5600 (5425, 5435, 5445, 5650, 5660): tratores médios. Peças de motor, transmissão, hidráulica, freios e embreagem.",
    },
    {
      slug: "serie-6300",
      rotulo: "Serie 6300 / 6700",
      faixa: "120–180 hp",
      resumen_es:
        "Series 6300 y 6700 (6350, 6360, 6713, 6714): tractores de mayor potencia. Repuestos de motor, transmisión, hidráulica y tracción.",
      resumen_pt:
        "Séries 6300 e 6700 (6350, 6360, 6713, 6714): tratores de maior potência. Peças de motor, transmissão, hidráulica e tração.",
    },
    {
      slug: "serie-7100",
      rotulo: "Serie 7100 / 7300",
      faixa: "140–240 hp · grandes",
      resumen_es:
        "Series 7100/7300 (7140, 7150, 7180, 7350, 7370, 7415): alta potencia para grano. Repuestos de motor, transmisión Dyna, hidráulica y rodado.",
      resumen_pt:
        "Séries 7100/7300 (7140, 7150, 7180, 7350, 7370, 7415): alta potência para grãos. Peças de motor, transmissão Dyna, hidráulica e rodado.",
    },
  ],
  modelos: [
    M("265", "serie-200", { hp: "60 hp" }),
    M("275", "serie-200", { hp: "75 hp" }),
    M("283", "serie-200", { hp: "85 hp" }),
    M("290", "serie-200", { hp: "90 hp" }),
    M("292", "serie-200", { hp: "90 hp" }),
    M("296", "serie-200"),
    M("297", "serie-200", { hp: "105 hp" }),
    M("299", "serie-200", { hp: "120 hp" }),
    M("4275", "serie-4200", { hp: "75 hp" }),
    M("4283", "serie-4200", { hp: "85 hp" }),
    M("4290", "serie-4200", { hp: "90 hp" }),
    M("4292", "serie-4200", { hp: "95 hp" }),
    M("4297", "serie-4200", { hp: "105 hp" }),
    M("4299", "serie-4200", { hp: "120 hp" }),
    M("4408", "serie-4700", { hp: "85 hp" }),
    M("4409", "serie-4700", { hp: "95 hp" }),
    M("4707", "serie-4700", { hp: "75 hp" }),
    M("4708", "serie-4700", { hp: "85 hp" }),
    M("4709", "serie-4700", { hp: "95 hp" }),
    M("5425", "serie-5400", { hp: "85 hp" }),
    M("5435", "serie-5400", { hp: "95 hp" }),
    M("5445", "serie-5400", { hp: "105 hp" }),
    M("5650", "serie-5400", { hp: "115 hp" }),
    M("5660", "serie-5400", { hp: "125 hp" }),
    M("6350", "serie-6300", { hp: "120 hp" }),
    M("6360", "serie-6300", { hp: "130 hp" }),
    M("6713", "serie-6300", { hp: "130 hp" }),
    M("6714", "serie-6300", { hp: "140 hp" }),
    M("7140", "serie-7100", { hp: "140 hp" }),
    M("7150", "serie-7100", { hp: "150 hp" }),
    M("7180", "serie-7100", { hp: "180 hp" }),
    M("7350", "serie-7100", { hp: "205 hp" }),
    M("7370", "serie-7100", { hp: "230 hp" }),
    M("7415", "serie-7100", { hp: "240 hp" }),
  ],
  sistemas: SISTEMAS_PADRAO,
  locais: LOCAIS_MASSEY,
  mantenimiento: mantenimientoGenerico("Massey Ferguson"),
  piezas: piezasPadrao(),
};
