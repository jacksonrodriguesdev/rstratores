// Páginas de cidade (Uruguai) da New Holland. Texto próprio por zona (voz NH: versatilidade da
// linha TL/TS, T6/T7 de Curitiba, colheitadeiras), séries reais da marca. Só espanhol.
import { gerarLocaisMarca, type ZonaKey, type ZonaMarca } from "./locais-gen";
import type { LocalM } from "../marca-seo";

const ZONAS: Record<ZonaKey, ZonaMarca> = {
  granos: {
    zona: "agricultura de granos",
    series: ["serie-ts", "serie-tm", "serie-t"],
    foco: "hidraulica",
    foco2: "filtros",
    intro: (c, d) =>
      `${c}, en ${d}, es zona fuerte de granos, y la New Holland está muy presente con las series TS y TM y las actuales T6/T7 de Curitiba trabajando la siembra directa y la pulverización.`,
    gancho: (c) =>
      `En ${c}, para las New Holland de grano se piden mucho hidráulica y filtros por las horas de chacra.`,
  },
  arroz: {
    zona: "arroz y ganadería",
    series: ["serie-ts", "serie-tm"],
    foco: "cosechadoras",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), zona de arroz, las New Holland de las series TS y TM acompañan a las cosechadoras sobre los arrozales y el terreno blando típico de la cuenca.`,
    gancho: (c) =>
      `Por el arroz, en ${c} las piezas de cosechadora y la hidráulica son lo más pedido para las New Holland.`,
  },
  leche: {
    zona: "lechería y chacra",
    series: ["serie-tl", "serie-tt", "serie-ts"],
    foco: "hidraulica",
    foco2: "filtros",
    intro: (c, d) =>
      `Los tambos de ${c} (${d}) son terreno de la New Holland utilitaria: la línea TL Exitus, la TT y la TS hacen el trabajo diario con mixer, segadora y enfardadora.`,
    gancho: (c) =>
      `Por el uso diario del tambo, en ${c} la hidráulica y los filtros New Holland son lo que más se cambia.`,
  },
  ganaderia: {
    zona: "ganadería y campo natural",
    series: ["serie-tt", "serie-ts", "serie-30"],
    foco: "motor",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de ganadería, donde las New Holland —desde los clásicos de la serie 30 y Ford New Holland hasta la TT y la TS— hacen de todo en el campo.`,
    gancho: (c) =>
      `Por el trabajo rudo de campo, en ${c} el motor y la hidráulica son lo más pedido para las New Holland.`,
  },
  granja: {
    zona: "granja y horticultura",
    series: ["serie-tl", "serie-tt"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En la granja y la quinta de ${c} (${d}), las New Holland chicas y ágiles de la línea TL y la TT son las preferidas para moverse entre invernáculos y chacras.`,
    gancho: (c) =>
      `Por la horticultura, en ${c} los filtros y la hidráulica New Holland son lo más pedido.`,
  },
  citrus: {
    zona: "citricultura y horticultura con riego",
    series: ["serie-tl", "serie-tt"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, vive del citrus y la horticultura con riego, y las New Holland de la línea TL y TT se adaptan bien al monte citrícola y al trabajo de pulverización.`,
    gancho: (c) =>
      `Por el riego y el citrus, en ${c} salen mucho filtros e hidráulica para las New Holland.`,
  },
  mixto: {
    zona: "chacra, talleres y servicios",
    series: ["serie-tl", "serie-ts"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), entre servicios y la chacra de los alrededores, las New Holland de la línea TL y TS cubren tanto tareas de campo como de apoyo.`,
    gancho: (c) =>
      `En ${c} los filtros y la hidráulica New Holland son lo que más se cambia en el día a día.`,
  },
};

export const LOCAIS_NEW_HOLLAND: LocalM[] = gerarLocaisMarca(ZONAS);
