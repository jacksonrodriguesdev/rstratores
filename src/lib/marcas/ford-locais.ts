// Páginas de cidade (Uruguai) da Ford. Texto próprio por zona (voz Ford: clássicos que seguem
// trabalhando, peças difíceis de achar), séries reais da marca (todas clássicas). Só espanhol.
import { gerarLocaisMarca, type ZonaKey, type ZonaMarca } from "./locais-gen";
import type { LocalM } from "../marca-seo";

const ZONAS: Record<ZonaKey, ZonaMarca> = {
  granos: {
    zona: "agricultura de granos",
    series: ["serie-x610", "serie-x600"],
    foco: "motor",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), zona de granos, todavía hay muchos Ford clásicos de las series x600 y x610 trabajando el laboreo y la siembra. Son tractores nobles, y conseguir repuestos es lo que los mantiene andando.`,
    gancho: (c) =>
      `En ${c} conseguimos para los Ford piezas de motor e hidráulica que a veces cuesta encontrar en otro lado.`,
  },
  arroz: {
    zona: "arroz y ganadería",
    series: ["serie-x600", "serie-x610"],
    foco: "hidraulica",
    foco2: "rodamientos",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de arroz y ganadería, y los Ford de las series x600 y x610 siguen haciendo tareas de apoyo y laboreo pese a los años.`,
    gancho: (c) =>
      `Por el terreno húmedo, en ${c} para los Ford salen mucho hidráulica y rodamientos.`,
  },
  leche: {
    zona: "lechería y chacra",
    series: ["serie-1000", "serie-x600"],
    foco: "hidraulica",
    foco2: "frenos-y-embragues",
    intro: (c, d) =>
      `En los tambos de ${c} (${d}), los Ford clásicos de la serie 1000 y los x600 siguen moviendo mixer y acoplado todos los días: tractores simples y duraderos.`,
    gancho: (c) =>
      `Por el uso diario del tambo, en ${c} para los Ford se piden mucho hidráulica, frenos y embrague.`,
  },
  ganaderia: {
    zona: "ganadería y campo natural",
    series: ["serie-x600", "serie-x610"],
    foco: "motor",
    foco2: "frenos-y-embragues",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de ganadería, y ahí los Ford x600 y x610 son el típico tractor de campo que nunca se jubila mientras consiga repuestos.`,
    gancho: (c) =>
      `Por el trabajo de campo, en ${c} para los Ford el motor, los frenos y el embrague son lo más pedido.`,
  },
  granja: {
    zona: "granja y horticultura",
    series: ["serie-1000", "serie-x600"],
    foco: "frenos-y-embragues",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En la granja de ${c} (${d}), los Ford chicos de la serie 1000 y los x600 son clásicos para la quinta y la chacra familiar.`,
    gancho: (c) => `En ${c} para los Ford de quinta se piden mucho embrague, frenos e hidráulica.`,
  },
  citrus: {
    zona: "citricultura y horticultura con riego",
    series: ["serie-1000", "serie-x600"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, vive del citrus y el riego, y los Ford de la serie 1000 y x600 siguen útiles para el monte y la pulverización.`,
    gancho: (c) => `Por el riego y el citrus, en ${c} para los Ford salen filtros e hidráulica.`,
  },
  mixto: {
    zona: "chacra, talleres y servicios",
    series: ["serie-x600", "serie-x610"],
    foco: "motor",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), entre talleres y la chacra de los alrededores, los Ford x600 y x610 siguen siendo el fierro de confianza para tareas de apoyo.`,
    gancho: (c) => `En ${c} para los Ford el motor y la hidráulica son lo que más se busca.`,
  },
};

export const LOCAIS_FORD: LocalM[] = gerarLocaisMarca(ZONAS);
