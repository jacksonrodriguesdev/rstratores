// Config Case IH para o engine de SEO por marca. Linhas Farmall, Maxxum, Puma, Magnum e MXM.
import {
  M,
  SISTEMAS_PADRAO,
  piezasPadrao,
  mantenimientoGenerico,
  type MarcaConfig,
} from "../marca-seo";
import { LOCAIS_CASE_IH } from "./case-ih-locais";

export const CASE_IH: MarcaConfig = {
  marca: "Case IH",
  slug: "case-ih",
  cor: "#c8102e",
  tagline_es:
    "Líneas Farmall, Maxxum, Puma y Magnum, más los clásicos MXM y cosechadoras Axial-Flow.",
  tagline_pt:
    "Linhas Farmall, Maxxum, Puma e Magnum, mais os clássicos MXM e colheitadeiras Axial-Flow.",
  texto_seo_es:
    "En AGRO PARTS trabajamos repuestos Case IH para tractores y cosechadoras: la línea Farmall (y Farmall JX), las series Maxxum, Puma y Magnum, y los clásicos MXM. Piezas de motor, transmisión, hidráulica, dirección, frenos, embrague, filtros, rodamientos y sellos — cada repuesto con su código original para que cotices rápido y sin errores. Micro-exportación desde Chuy con 0% de arancel Mercosur y entrega a todo Uruguay.",
  texto_seo_pt:
    "Na AGRO PARTS trabalhamos com peças Case IH para tratores e colheitadeiras: a linha Farmall (e Farmall JX), as séries Maxxum, Puma e Magnum, e os clássicos MXM. Peças de motor, transmissão, hidráulica, direção, freios, embreagem, filtros, rolamentos e retentores — cada peça com o código original para você orçar rápido e sem erro. Atendemos produtores de todo o Rio Grande do Sul, com nota fiscal e envio por transportadora.",
  series: [
    {
      slug: "farmall",
      rotulo: "Farmall",
      faixa: "60–140 hp · utilitarios",
      resumen_es:
        "Línea Farmall (60, 80, 95, 100, 110C, Max 140, JX, JXM): utilitarios muy usados. Repuestos de motor, transmisión, hidráulica, embrague y filtros.",
      resumen_pt:
        "Linha Farmall (60, 80, 95, 100, 110C, Max 140, JX, JXM): utilitários muito usados. Peças de motor, transmissão, hidráulica, embreagem e filtros.",
    },
    {
      slug: "maxxum",
      rotulo: "Maxxum",
      faixa: "110–180 hp",
      resumen_es:
        "Serie Maxxum (110, 125, 135, 150, 165, 180): tractores medianos. Repuestos de motor, transmisión, hidráulica y tracción.",
      resumen_pt:
        "Série Maxxum (110, 125, 135, 150, 165, 180): tratores médios. Peças de motor, transmissão, hidráulica e tração.",
    },
    {
      slug: "puma",
      rotulo: "Puma",
      faixa: "140–260 hp",
      resumen_es:
        "Serie Puma (140, 155, 170, 185, 215, 230): alta potencia para grano. Repuestos de motor, transmisión, hidráulica y rodado.",
      resumen_pt:
        "Série Puma (140, 155, 170, 185, 215, 230): alta potência para grãos. Peças de motor, transmissão, hidráulica e rodado.",
    },
    {
      slug: "magnum",
      rotulo: "Magnum",
      faixa: "235–405 hp · grandes",
      resumen_es:
        "Serie Magnum (235, 260, 280, 315, 340, 380): los más potentes. Repuestos de motor, transmisión, hidráulica y tren de rodaje.",
      resumen_pt:
        "Série Magnum (235, 260, 280, 315, 340, 380): os mais potentes. Peças de motor, transmissão, hidráulica e material rodante.",
    },
    {
      slug: "mxm",
      rotulo: "MXM (clásicos)",
      faixa: "clásicos",
      resumen_es:
        "Clásicos MXM (MXM140, MXM165) que siguen trabajando. Repuestos de motor, transmisión, hidráulica, embrague y frenos.",
      resumen_pt:
        "Clássicos MXM (MXM140, MXM165) que seguem trabalhando. Peças de motor, transmissão, hidráulica, embreagem e freios.",
    },
  ],
  modelos: [
    M("Farmall 60", "farmall", { hp: "60 hp" }),
    M("Farmall 80", "farmall", { hp: "80 hp" }),
    M("Farmall 95", "farmall", { hp: "95 hp" }),
    M("Farmall 100", "farmall", { hp: "100 hp" }),
    M("Farmall 110C", "farmall", { hp: "110 hp" }),
    M("Farmall Max 140", "farmall", { hp: "140 hp" }),
    M("Farmall JX", "farmall", { hp: "75–110 hp" }),
    M("Farmall JXM", "farmall", { hp: "80–90 hp" }),
    M("Maxxum 110", "maxxum", { hp: "110 hp" }),
    M("Maxxum 125", "maxxum", { hp: "125 hp" }),
    M("Maxxum 135", "maxxum", { hp: "135 hp" }),
    M("Maxxum 150", "maxxum", { hp: "150 hp" }),
    M("Maxxum 165", "maxxum", { hp: "165 hp" }),
    M("Maxxum 180", "maxxum", { hp: "180 hp" }),
    M("Puma 140", "puma", { hp: "140 hp" }),
    M("Puma 155", "puma", { hp: "155 hp" }),
    M("Puma 170", "puma", { hp: "170 hp" }),
    M("Puma 185", "puma", { hp: "185 hp" }),
    M("Puma 215", "puma", { hp: "215 hp" }),
    M("Puma 230", "puma", { hp: "230 hp" }),
    M("Magnum 235", "magnum", { hp: "235 hp" }),
    M("Magnum 260", "magnum", { hp: "260 hp" }),
    M("Magnum 280", "magnum", { hp: "280 hp" }),
    M("Magnum 315", "magnum", { hp: "315 hp" }),
    M("Magnum 340", "magnum", { hp: "340 hp" }),
    M("Magnum 380", "magnum", { hp: "380 hp" }),
    M("MXM140", "mxm", { hp: "140 hp" }),
    M("MXM165", "mxm", { hp: "165 hp" }),
  ],
  sistemas: SISTEMAS_PADRAO,
  locais: LOCAIS_CASE_IH,
  mantenimiento: mantenimientoGenerico("Case IH"),
  piezas: piezasPadrao(),
};
