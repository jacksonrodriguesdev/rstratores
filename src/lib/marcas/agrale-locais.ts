// Páginas de cidade (Uruguai) da Agrale. Texto próprio por zona (voz Agrale: tratores robustos e
// de mecânica simples), séries reais da marca. Só espanhol.
import { gerarLocaisMarca, type ZonaKey, type ZonaMarca } from "./locais-gen";
import type { LocalM } from "../marca-seo";

const ZONAS: Record<ZonaKey, ZonaMarca> = {
  granos: {
    zona: "agricultura de granos",
    series: ["serie-bx", "serie-5000"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), zona de granos, las Agrale de la Serie BX y la 5000 aportan un tractor robusto y de mecánica simple para el laboreo y las tareas de apoyo en la chacra.`,
    gancho: (c) =>
      `En ${c}, para las Agrale, los filtros y la hidráulica son lo que más se cambia en la temporada.`,
  },
  arroz: {
    zona: "arroz y ganadería",
    series: ["serie-5000", "serie-bx"],
    foco: "hidraulica",
    foco2: "rodamientos",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de arroz y ganadería, y las Agrale 5000 y BX se ganan el lugar por aguantar el trabajo pesado en terreno húmedo.`,
    gancho: (c) =>
      `Por el terreno húmedo, en ${c} para las Agrale salen mucho hidráulica y rodamientos.`,
  },
  leche: {
    zona: "lechería y chacra",
    series: ["serie-4000", "serie-5000"],
    foco: "hidraulica",
    foco2: "filtros",
    intro: (c, d) =>
      `En los tambos de ${c} (${d}), las Agrale 4000 y 5000 son tractores prácticos para el trabajo diario con mixer y acoplado, con una mecánica fácil de mantener.`,
    gancho: (c) =>
      `Por el uso diario del tambo, en ${c} la hidráulica y los filtros de las Agrale son lo más pedido.`,
  },
  ganaderia: {
    zona: "ganadería y campo natural",
    series: ["serie-4000", "serie-5000", "serie-bx"],
    foco: "motor",
    foco2: "frenos-y-embragues",
    intro: (c, d) =>
      `${c}, en ${d}, es zona de ganadería, y ahí las Agrale 4000, 5000 y BX lucen su fuerte: tractores robustos y simples para el trabajo rudo de campo.`,
    gancho: (c) =>
      `Por el uso de campo, en ${c} para las Agrale el motor, los frenos y el embrague son lo más pedido.`,
  },
  granja: {
    zona: "granja y horticultura",
    series: ["serie-4000", "serie-na"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En la granja de ${c} (${d}), las Agrale chicas de la serie 4000 y la NA son prácticas y maniobrables para la quinta y las tareas de chacra familiar.`,
    gancho: (c) =>
      `Por la horticultura, en ${c} los filtros y la hidráulica de las Agrale son lo más pedido.`,
  },
  citrus: {
    zona: "citricultura y horticultura con riego",
    series: ["serie-4000", "serie-na"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `${c}, en ${d}, vive del citrus y el riego, y las Agrale 4000 y NA se defienden en el monte y la pulverización con su mecánica sencilla.`,
    gancho: (c) =>
      `Por el riego y el citrus, en ${c} salen mucho filtros e hidráulica para las Agrale.`,
  },
  mixto: {
    zona: "chacra, talleres y servicios",
    series: ["serie-4000", "serie-5000"],
    foco: "filtros",
    foco2: "hidraulica",
    intro: (c, d) =>
      `En ${c} (${d}), entre servicios y la chacra de los alrededores, las Agrale 4000 y 5000 cubren tareas de campo y de apoyo con bajo costo de mantenimiento.`,
    gancho: (c) =>
      `En ${c} los filtros y la hidráulica de las Agrale son lo que más se cambia en el día a día.`,
  },
};

export const LOCAIS_AGRALE: LocalM[] = gerarLocaisMarca(ZONAS);
