// Config Agrale para o engine de SEO por marca. Tratores Agrale (fabricados em Caxias do Sul/RS).
import {
  M,
  SISTEMAS_PADRAO,
  piezasPadrao,
  mantenimientoGenerico,
  type MarcaConfig,
} from "../marca-seo";
import { LOCAIS_AGRALE } from "./agrale-locais";

export const AGRALE: MarcaConfig = {
  marca: "Agrale",
  slug: "agrale",
  cor: "#1b3a5b",
  tagline_es: "Tractores Agrale 4100, 4118, 4230, serie 5000 y la línea BX.",
  tagline_pt: "Tratores Agrale 4100, 4118, 4230, série 5000 e a linha BX.",
  texto_seo_es:
    "En AGRO PARTS trabajamos repuestos para tractores Agrale: los clásicos de la serie 4000 (4100, 4118, 4230), la serie 5000 (5075, 5085, 5105) y la línea BX/6000. Piezas de motor, transmisión, hidráulica, frenos, embrague y filtros — cada repuesto con su código original para que cotices rápido y sin errores. Micro-exportación desde Chuy con 0% de arancel Mercosur y entrega a todo Uruguay.",
  texto_seo_pt:
    "Na AGRO PARTS trabalhamos com peças para tratores Agrale, fabricados em Caxias do Sul, aqui no Rio Grande do Sul: os clássicos da série 4000 (4100, 4118, 4230), a série 5000 (5075, 5085, 5105) e a linha BX/6000. Peças de motor, transmissão, hidráulica, freios, embreagem e filtros — cada peça com o código original para você orçar rápido e sem erro. Atendemos produtores de todo o RS, com nota fiscal e envio por transportadora.",
  series: [
    {
      slug: "serie-4000",
      rotulo: "Serie 4000 (clásicos)",
      faixa: "45–75 hp",
      resumen_es:
        "Los clásicos Agrale 4100, 4118, 4230 y 4300. Repuestos de motor, transmisión, hidráulica, embrague y frenos con código original.",
      resumen_pt:
        "Os clássicos Agrale 4100, 4118, 4230 e 4300. Peças de motor, transmissão, hidráulica, embreagem e freios com código original.",
    },
    {
      slug: "serie-5000",
      rotulo: "Serie 5000",
      faixa: "75–105 hp",
      resumen_es:
        "Serie 5000 (5075, 5085, 5105, 5580, 5650): tractores medianos. Repuestos de motor, transmisión, hidráulica y filtros.",
      resumen_pt:
        "Série 5000 (5075, 5085, 5105, 5580, 5650): tratores médios. Peças de motor, transmissão, hidráulica e filtros.",
    },
    {
      slug: "serie-bx",
      rotulo: "Serie BX / 6000",
      faixa: "110–150 hp",
      resumen_es:
        "Línea BX y 6000 (BX 4.150, BX 6.110, BX 6.150, 6110, 6150): mayor potencia. Repuestos de motor, transmisión, hidráulica y tracción.",
      resumen_pt:
        "Linha BX e 6000 (BX 4.150, BX 6.110, BX 6.150, 6110, 6150): maior potência. Peças de motor, transmissão, hidráulica e tração.",
    },
    {
      slug: "serie-na",
      rotulo: "Serie NA",
      faixa: "utilitarios",
      resumen_es:
        "Serie NA (NA 80, NA 90): tractores utilitarios Agrale. Repuestos de motor, transmisión, hidráulica y filtros.",
      resumen_pt:
        "Série NA (NA 80, NA 90): tratores utilitários Agrale. Peças de motor, transmissão, hidráulica e filtros.",
    },
  ],
  modelos: [
    M("4100", "serie-4000"),
    M("4118", "serie-4000"),
    M("4230", "serie-4000"),
    M("4300", "serie-4000"),
    M("5075", "serie-5000", { hp: "75 hp" }),
    M("5085", "serie-5000", { hp: "85 hp" }),
    M("5105", "serie-5000", { hp: "105 hp" }),
    M("5580", "serie-5000"),
    M("5650", "serie-5000"),
    M("BX 4.150", "serie-bx", { hp: "150 hp" }),
    M("BX 6.110", "serie-bx", { hp: "110 hp" }),
    M("BX 6.150", "serie-bx", { hp: "150 hp" }),
    M("6110", "serie-bx", { hp: "110 hp" }),
    M("6150", "serie-bx", { hp: "150 hp" }),
    M("NA 80", "serie-na", { hp: "78 hp" }),
    M("NA 90", "serie-na", { hp: "90 hp" }),
  ],
  sistemas: SISTEMAS_PADRAO,
  locais: LOCAIS_AGRALE,
  mantenimiento: mantenimientoGenerico("Agrale"),
  piezas: piezasPadrao(),
};
