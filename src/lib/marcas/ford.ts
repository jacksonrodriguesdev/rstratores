// Config Ford para o engine de SEO por marca. Clássicos Ford que siguen trabajando no campo.
import {
  M,
  SISTEMAS_PADRAO,
  piezasPadrao,
  mantenimientoGenerico,
  type MarcaConfig,
} from "../marca-seo";

export const FORD: MarcaConfig = {
  marca: "Ford",
  slug: "ford",
  cor: "#003478",
  tagline_es: "Los clásicos Ford 4600, 5600, 6600, 6610 y 7610 que siguen en el campo.",
  texto_seo_es:
    "En AGRO PARTS trabajamos repuestos para los clásicos tractores Ford que siguen trabajando en Uruguay: las series x600 (3600, 4600, 5600, 6600, 7600), x610 (5610, 6610, 7610, 7630) y la línea 1000. Piezas de motor, bomba hidráulica, embrague, frenos, dirección y transmisión — cada repuesto con su código original para que cotices rápido y sin errores. Micro-exportación desde Chuy con 0% de arancel Mercosur y entrega a todo Uruguay.",
  series: [
    {
      slug: "serie-x600",
      rotulo: "Serie x600 (clásicos)",
      faixa: "40–100 hp",
      resumen_es:
        "Los clásicos Ford 2600, 3600, 4600, 5600, 6600 y 7600. Repuestos de motor, embrague, hidráulica, frenos y transmisión con código original.",
    },
    {
      slug: "serie-x610",
      rotulo: "Serie x610",
      faixa: "60–105 hp",
      resumen_es:
        "Ford 5610, 6610, 7610 y 7630: evolución de los x600. Repuestos de motor, bomba hidráulica, embrague, frenos y transmisión.",
    },
    {
      slug: "serie-1000",
      rotulo: "Serie 1000 (antiguos)",
      faixa: "clásicos",
      resumen_es:
        "Ford 2000, 3000, 4000 y 5000: tractores antiguos que siguen trabajando. Repuestos de motor, embrague, hidráulica y transmisión.",
    },
  ],
  modelos: [
    M("2600", "serie-x600"),
    M("3600", "serie-x600"),
    M("4600", "serie-x600"),
    M("5600", "serie-x600"),
    M("6600", "serie-x600"),
    M("7600", "serie-x600"),
    M("5610", "serie-x610"),
    M("6610", "serie-x610"),
    M("7610", "serie-x610"),
    M("7630", "serie-x610"),
    M("Ford 2000", "serie-1000"),
    M("Ford 3000", "serie-1000"),
    M("Ford 4000", "serie-1000"),
    M("Ford 5000", "serie-1000"),
  ],
  sistemas: SISTEMAS_PADRAO,
  mantenimiento: mantenimientoGenerico("Ford"),
  piezas: piezasPadrao(),
};
