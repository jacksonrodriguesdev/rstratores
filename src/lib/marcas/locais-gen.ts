// Gerador compartilhado das páginas de cidade (faceta /$local do engine marca-seo) para as marcas
// além do John Deere. A geografia (departamento → zona agrícola do Uruguai) é independente de marca;
// cada marca passa suas próprias séries e seu próprio texto por zona, para que o conteúdo seja
// distinto entre marcas (não duplicado/doorway). Só espanhol (Uruguai), igual ao padrão do JD.
import { CIUDADES_EXPORT, ciudadesVecinas } from "../seo-exportacion";
import type { LocalM } from "../marca-seo";

export type ZonaKey = "granos" | "arroz" | "leche" | "ganaderia" | "granja" | "citrus" | "mixto";

// Mesma leitura de zona agrícola por departamento usada no John Deere (geografia real do Uruguai).
export const ZONA_DEP: Record<string, ZonaKey> = {
  Artigas: "arroz",
  Canelones: "granja",
  "Cerro Largo": "arroz",
  Colonia: "leche",
  Durazno: "ganaderia",
  Flores: "granos",
  Florida: "leche",
  Lavalleja: "ganaderia",
  Maldonado: "ganaderia",
  Montevideo: "mixto",
  Paysandú: "granos",
  "Río Negro": "granos",
  Rivera: "ganaderia",
  Rocha: "arroz",
  Salto: "citrus",
  "San José": "leche",
  Soriano: "granos",
  Tacuarembó: "ganaderia",
  "Treinta y Tres": "arroz",
};

export type ZonaMarca = {
  zona: string;
  series: string[];
  foco: string;
  foco2: string;
  intro: (ciudad: string, dep: string) => string;
  gancho: (ciudad: string) => string;
};

// Monta a lista de TODAS as cidades do Uruguai para uma marca, a partir das zonas que a marca define.
export function gerarLocaisMarca(zonas: Record<ZonaKey, ZonaMarca>): LocalM[] {
  return CIUDADES_EXPORT.map((c) => {
    const z = zonas[ZONA_DEP[c.departamento] ?? "mixto"];
    return {
      slug: c.slug,
      ciudad: c.nombre,
      departamento: c.departamento,
      zona: z.zona,
      series: z.series,
      foco: z.foco,
      foco2: z.foco2,
      vizinhos: ciudadesVecinas(c, 4).map((v) => v.slug),
      intro_es: z.intro(c.nombre, c.departamento),
      gancho_es: z.gancho(c.nombre),
    };
  }).sort((a, b) => a.ciudad.localeCompare(b.ciudad, "es"));
}
