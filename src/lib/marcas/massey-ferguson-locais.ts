// Páginas de cidade (Uruguai) do Massey Ferguson. Texto próprio por zona (voz Massey: Perkins,
// clássicos 200, presença no campo uruguaio), séries reais da marca. Só espanhol.
import { gerarLocaisMarca, type ZonaKey, type ZonaMarca } from "./locais-gen";
import type { LocalM } from "../marca-seo";

const ZONAS: Record<ZonaKey, ZonaMarca> = {
  granos: {
    zona: "agricultura de granos",
    series: ["serie-5400", "serie-6300", "serie-7100"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), zona de agricultura de granos, el Massey Ferguson es de los tractores más vistos entre las chacras de soja, trigo y maíz. Por la potencia que pide la siembra directa, ahí trabajan sobre todo las series 5400, 6300 y 7100.`,
    gancho: (c) =>
      `En ${c} lo que más nos piden para los Massey son filtros e hidráulica para aguantar la zafra sin parar.`,
  },
  arroz: {
    zona: "arroz y ganadería",
    series: ["serie-4200", "serie-5400", "serie-6300"],
    foco: "cosechadoras",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de arroz y ganadería, y ahí los Massey Ferguson de las series 4200, 5400 y 6300 trabajan junto a cosechadoras sobre terreno húmedo y pesado.`,
    gancho: (c) =>
      `Por el arroz, en ${c} salen mucho piezas de cosechadora e hidráulica para los Massey.`,
  },
  leche: {
    zona: "lechería y chacra",
    series: ["serie-200", "serie-4700", "serie-4200"],
    foco: "hidraulica",
    foco2: "filtros",
    intro: (c, d) =>
      `En los tambos de ${c} (${d}) el Massey Ferguson es un clásico del trabajo diario: los 200, la línea 4700 y la serie 4200 mueven mixer, segadora y enfardadora todos los días.`,
    gancho: (c) =>
      `Por el uso diario del tambo, en ${c} la hidráulica y los filtros Massey son lo que más se cambia.`,
  },
  ganaderia: {
    zona: "ganadería y campo natural",
    series: ["serie-200", "serie-4200", "serie-5400"],
    foco: "motor",
    foco2: "frenos-y-embragues",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de ganadería y campo natural, donde los Massey Ferguson —desde los clásicos 200 hasta las series 4200 y 5400— hacen el trabajo de todos los días, muchas veces lejos del taller.`,
    gancho: (c) =>
      `Por el trabajo de campo, en ${c} el motor Perkins, los frenos y el embrague son lo más pedido para los Massey.`,
  },
  granja: {
    zona: "granja y horticultura",
    series: ["serie-200", "serie-4700"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En las chacras y quintas de ${c} (${d}), los Massey Ferguson compactos de la serie 200 y la línea 4700 son los que más se ven en tareas de granja y horticultura.`,
    gancho: (c) =>
      `Por la horticultura, en ${c} los filtros y la hidráulica de los Massey son lo más pedido.`,
  },
  citrus: {
    zona: "citricultura y horticultura con riego",
    series: ["serie-200", "serie-4700"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de citricultura y horticultura con riego, y ahí los Massey Ferguson 200 y 4700 trabajan en el monte y la quinta con pulverizadora y equipos de riego.`,
    gancho: (c) =>
      `Por el riego y el citrus, en ${c} salen mucho filtros e hidráulica para los Massey.`,
  },
  mixto: {
    zona: "chacra, talleres y servicios",
    series: ["serie-200", "serie-4200"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), entre talleres, servicios y la chacra de los alrededores, los Massey Ferguson 200 y 4200 son de los tractores más comunes para tareas de campo y de apoyo.`,
    gancho: (c) =>
      `En ${c} los filtros y la hidráulica Massey son lo que más se cambia en el uso diario.`,
  },
};

export const LOCAIS_MASSEY: LocalM[] = gerarLocaisMarca(ZONAS);
