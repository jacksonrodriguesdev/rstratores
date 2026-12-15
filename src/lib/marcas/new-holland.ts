// Config New Holland para o engine de SEO por marca. Inclui a linha TL/TT/TS/TM, a série 30 (com os
// clássicos Ford New Holland) e as séries T6/T7. Modelos curados, manutenção genérica.
import {
  M,
  SISTEMAS_PADRAO,
  piezasPadrao,
  mantenimientoGenerico,
  type MarcaConfig,
} from "../marca-seo";
import { LOCAIS_NEW_HOLLAND } from "./new-holland-locais";

export const NEW_HOLLAND: MarcaConfig = {
  marca: "New Holland",
  slug: "new-holland",
  cor: "#0d4c92",
  tagline_es: "Línea TL, TT, TS y TM, serie 30 (Ford New Holland) y las series T6 y T7.",
  tagline_pt: "Linha TL, TT, TS e TM, série 30 (Ford New Holland) e as séries T6 e T7.",
  texto_seo_es:
    "En AGRO PARTS trabajamos repuestos New Holland para tractores y cosechadoras: la línea TL Exitus, las series TT, TS y TM, los clásicos de la serie 30 y Ford New Holland (7630, 8030, 6610, 7610) y las series T6 y T7. Piezas de motor, transmisión, hidráulica, dirección, frenos, embrague, filtros, rodamientos y sellos — cada repuesto con su código original para que cotices rápido y sin errores. Micro-exportación desde Chuy con 0% de arancel Mercosur y entrega a todo Uruguay.",
  texto_seo_pt:
    "Na AGRO PARTS trabalhamos com peças New Holland para tratores e colheitadeiras: a linha TL Exitus, as séries TT, TS e TM, os clássicos da série 30 e Ford New Holland (7630, 8030, 6610, 7610) e as séries T6 e T7. Peças de motor, transmissão, hidráulica, direção, freios, embreagem, filtros, rolamentos e retentores — cada peça com o código original para você orçar rápido e sem erro. Atendemos produtores de todo o Rio Grande do Sul, com nota fiscal e envio por transportadora.",
  series: [
    {
      slug: "serie-tl",
      rotulo: "Serie TL / TL Exitus",
      faixa: "60–100 hp · utilitarios",
      resumen_es:
        "Línea TL / TL Exitus (TL60E, TL75E, TL85E, TL95E, TL100): utilitarios muy usados. Repuestos de motor, transmisión, hidráulica, embrague y filtros.",
      resumen_pt:
        "Linha TL / TL Exitus (TL60E, TL75E, TL85E, TL95E, TL100): utilitários muito usados. Peças de motor, transmissão, hidráulica, embreagem e filtros.",
    },
    {
      slug: "serie-tt",
      rotulo: "Serie TT",
      faixa: "55–90 hp",
      resumen_es:
        "Serie TT (TT3840, TT4030, TT55, TT75, TT4.90): tractores simples y robustos. Repuestos de motor, transmisión, hidráulica y frenos.",
      resumen_pt:
        "Série TT (TT3840, TT4030, TT55, TT75, TT4.90): tratores simples e robustos. Peças de motor, transmissão, hidráulica e freios.",
    },
    {
      slug: "serie-ts",
      rotulo: "Serie TS",
      faixa: "90–125 hp",
      resumen_es:
        "Serie TS (TS6, TS100, TS110, TS120, TS125): tractores medianos. Repuestos de motor, transmisión, hidráulica, dirección y embrague.",
      resumen_pt:
        "Série TS (TS6, TS100, TS110, TS120, TS125): tratores médios. Peças de motor, transmissão, hidráulica, direção e embreagem.",
    },
    {
      slug: "serie-tm",
      rotulo: "Serie TM",
      faixa: "120–180 hp",
      resumen_es:
        "Serie TM (TM120, TM150, TM165, TM180): mayor potencia. Repuestos de motor, transmisión, hidráulica y tracción.",
      resumen_pt:
        "Série TM (TM120, TM150, TM165, TM180): maior potência. Peças de motor, transmissão, hidráulica e tração.",
    },
    {
      slug: "serie-30",
      rotulo: "Serie 30 / Ford New Holland",
      faixa: "clásicos",
      resumen_es:
        "Serie 30 y los clásicos Ford New Holland (7630, 8030, 5610, 6610, 7610) que siguen trabajando. Repuestos de motor, bomba hidráulica, embrague, frenos y transmisión.",
      resumen_pt:
        "Série 30 e os clássicos Ford New Holland (7630, 8030, 5610, 6610, 7610) que seguem trabalhando. Peças de motor, bomba hidráulica, embreagem, freios e transmissão.",
    },
    {
      slug: "serie-t",
      rotulo: "Serie T6 / T7",
      faixa: "110–260 hp · actuales",
      resumen_es:
        "Series T6 y T7 (T6.110, T6.130, T7.175, T7.190, T7.245, T7.260), fabricadas en Curitiba. Repuestos de motor, transmisión, hidráulica y electrónica.",
      resumen_pt:
        "Séries T6 e T7 (T6.110, T6.130, T7.175, T7.190, T7.245, T7.260), fabricadas em Curitiba. Peças de motor, transmissão, hidráulica e eletrônica.",
    },
  ],
  modelos: [
    M("TL60E", "serie-tl", { hp: "60 hp" }),
    M("TL75E", "serie-tl", { hp: "75 hp" }),
    M("TL85E", "serie-tl", { hp: "85 hp" }),
    M("TL95E", "serie-tl", { hp: "95 hp" }),
    M("TL100", "serie-tl", { hp: "100 hp" }),
    M("TT3840", "serie-tt", { hp: "55 hp" }),
    M("TT4030", "serie-tt", { hp: "75 hp" }),
    M("TT55", "serie-tt", { hp: "55 hp" }),
    M("TT75", "serie-tt", { hp: "75 hp" }),
    M("TT4.90", "serie-tt", { hp: "90 hp" }),
    M("TS6", "serie-ts"),
    M("TS100", "serie-ts", { hp: "100 hp" }),
    M("TS110", "serie-ts", { hp: "110 hp" }),
    M("TS120", "serie-ts", { hp: "120 hp" }),
    M("TS125", "serie-ts", { hp: "125 hp" }),
    M("TM120", "serie-tm", { hp: "120 hp" }),
    M("TM150", "serie-tm", { hp: "150 hp" }),
    M("TM165", "serie-tm", { hp: "165 hp" }),
    M("TM180", "serie-tm", { hp: "180 hp" }),
    M("7630", "serie-30", { hp: "105 hp" }),
    M("8030", "serie-30", { hp: "125 hp" }),
    M("5610", "serie-30", { nota_es: "Ford" }),
    M("6610", "serie-30", { nota_es: "Ford" }),
    M("7610", "serie-30", { nota_es: "Ford" }),
    M("T6.110", "serie-t", { hp: "110 hp" }),
    M("T6.130", "serie-t", { hp: "130 hp" }),
    M("T7.175", "serie-t", { hp: "175 hp" }),
    M("T7.190", "serie-t", { hp: "190 hp" }),
    M("T7.245", "serie-t", { hp: "245 hp" }),
    M("T7.260", "serie-t", { hp: "260 hp" }),
  ],
  sistemas: SISTEMAS_PADRAO,
  locais: LOCAIS_NEW_HOLLAND,
  mantenimiento: mantenimientoGenerico("New Holland"),
  piezas: piezasPadrao(),
};
