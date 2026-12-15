// Páginas de cidade (Uruguai) da Valtra. Texto próprio por zona (voz Valtra: herança Valmet,
// robustez e confiabilidade), séries reais da marca. Só espanhol.
import { gerarLocaisMarca, type ZonaKey, type ZonaMarca } from "./locais-gen";
import type { LocalM } from "../marca-seo";

const ZONAS: Record<ZonaKey, ZonaMarca> = {
  granos: {
    zona: "agricultura de granos",
    series: ["serie-bh", "serie-bt", "serie-s"],
    foco: "hidraulica",
    foco2: "filtros",
    intro: (c, d) =>
      `En ${c} (${d}), zona de granos, la Valtra se gana el lugar por robustez: las series BH, BT y la potente Serie S tiran la siembra directa y la pulverización en las chacras de soja y trigo.`,
    gancho: (c) =>
      `En ${c}, para las Valtra de grano, la hidráulica y los filtros son lo que más se cambia en plena zafra.`,
  },
  arroz: {
    zona: "arroz y ganadería",
    series: ["serie-bm", "serie-bh", "serie-bt"],
    foco: "cosechadoras",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, es zona arrocera, y la confiabilidad de las Valtra BM, BH y BT las hace aliadas de las cosechadoras sobre el barro de los arrozales.`,
    gancho: (c) =>
      `Por el arroz, en ${c} las piezas de cosechadora y la hidráulica de las Valtra son lo más pedido.`,
  },
  leche: {
    zona: "lechería y chacra",
    series: ["serie-a", "serie-bm"],
    foco: "hidraulica",
    foco2: "filtros",
    intro: (c, d) =>
      `En los tambos de ${c} (${d}), la Valtra Serie A y la BM son tractores de confianza para el trabajo diario con mixer, segadora y enfardadora.`,
    gancho: (c) =>
      `Por el uso diario del tambo, en ${c} la hidráulica y los filtros Valtra salen todo el tiempo.`,
  },
  ganaderia: {
    zona: "ganadería y campo natural",
    series: ["valmet", "serie-a", "serie-bm"],
    foco: "motor",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de ganadería, donde la herencia Valmet sigue viva: desde los clásicos Valmet hasta la Serie A y la BM, las Valtra aguantan el trabajo de campo sin quejarse.`,
    gancho: (c) =>
      `Por el uso rudo de campo, en ${c} el motor y la hidráulica son lo más pedido para las Valtra.`,
  },
  granja: {
    zona: "granja y horticultura",
    series: ["serie-a", "serie-bm"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En la granja de ${c} (${d}), la Valtra Serie A —ágil y robusta— y la BM son las elegidas para moverse en la quinta y la chacra chica.`,
    gancho: (c) =>
      `Por la horticultura, en ${c} los filtros y la hidráulica Valtra son lo más pedido.`,
  },
  citrus: {
    zona: "citricultura y horticultura con riego",
    series: ["serie-a", "serie-bm"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, vive del citrus y el riego, y la Valtra Serie A y la BM se defienden bien en el monte citrícola y la pulverización.`,
    gancho: (c) =>
      `Por el riego y el citrus, en ${c} salen mucho filtros e hidráulica para las Valtra.`,
  },
  mixto: {
    zona: "chacra, talleres y servicios",
    series: ["valmet", "serie-bm"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), entre servicios y la chacra de los alrededores, las Valtra —de los Valmet clásicos a la BM— cubren tareas de campo y de apoyo.`,
    gancho: (c) =>
      `En ${c} los filtros y la hidráulica Valtra son lo que más se cambia en el uso diario.`,
  },
};

export const LOCAIS_VALTRA: LocalM[] = gerarLocaisMarca(ZONAS);
