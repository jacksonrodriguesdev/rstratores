// Páginas de cidade (Uruguai) da Case IH. Texto próprio por zona (voz Case: potência Magnum/Puma,
// agricultura de precisão, grão), séries reais da marca. Só espanhol.
import { gerarLocaisMarca, type ZonaKey, type ZonaMarca } from "./locais-gen";
import type { LocalM } from "../marca-seo";

const ZONAS: Record<ZonaKey, ZonaMarca> = {
  granos: {
    zona: "agricultura de granos",
    series: ["maxxum", "puma", "magnum"],
    foco: "hidraulica",
    foco2: "filtros",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de granos de alto rinde, y la Case IH pisa fuerte con la potencia de la Maxxum, la Puma y la Magnum para la siembra directa y la pulverización de grandes superficies.`,
    gancho: (c) =>
      `En ${c}, para las Case IH de grano, la hidráulica y los filtros son lo más pedido en plena zafra.`,
  },
  arroz: {
    zona: "arroz y ganadería",
    series: ["maxxum", "puma"],
    foco: "cosechadoras",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), zona de arroz, las Case IH Maxxum y Puma acompañan a las cosechadoras sobre el terreno húmedo y exigente de la cuenca arrocera.`,
    gancho: (c) =>
      `Por el arroz, en ${c} las piezas de cosechadora y la hidráulica de las Case IH son lo más pedido.`,
  },
  leche: {
    zona: "lechería y chacra",
    series: ["farmall", "maxxum"],
    foco: "hidraulica",
    foco2: "filtros",
    intro: (c, d) =>
      `En los tambos de ${c} (${d}), la Case IH Farmall —ágil y práctica— y la Maxxum hacen el trabajo diario con mixer, segadora y enfardadora.`,
    gancho: (c) =>
      `Por el uso diario del tambo, en ${c} la hidráulica y los filtros Case IH son lo que más se cambia.`,
  },
  ganaderia: {
    zona: "ganadería y campo natural",
    series: ["farmall", "maxxum", "mxm"],
    foco: "motor",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de ganadería, donde las Case IH —de las clásicas MXM a la Farmall y la Maxxum— hacen el trabajo de campo de todos los días.`,
    gancho: (c) =>
      `Por el uso rudo de campo, en ${c} el motor y la hidráulica son lo más pedido para las Case IH.`,
  },
  granja: {
    zona: "granja y horticultura",
    series: ["farmall"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En la granja y la quinta de ${c} (${d}), la Case IH Farmall es la elegida por tamaño y maniobrabilidad para el trabajo entre hileras e invernáculos.`,
    gancho: (c) =>
      `Por la horticultura, en ${c} los filtros y la hidráulica de la Farmall son lo más pedido.`,
  },
  citrus: {
    zona: "citricultura y horticultura con riego",
    series: ["farmall", "maxxum"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, vive del citrus y el riego, y la Case IH Farmall y Maxxum se adaptan al monte citrícola y a la pulverización.`,
    gancho: (c) =>
      `Por el riego y el citrus, en ${c} salen mucho filtros e hidráulica para las Case IH.`,
  },
  mixto: {
    zona: "chacra, talleres y servicios",
    series: ["farmall", "mxm"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), entre servicios y la chacra de los alrededores, las Case IH Farmall y las clásicas MXM cubren tareas de campo y de apoyo.`,
    gancho: (c) =>
      `En ${c} los filtros y la hidráulica Case IH son lo que más se cambia en el uso diario.`,
  },
};

export const LOCAIS_CASE_IH: LocalM[] = gerarLocaisMarca(ZONAS);
