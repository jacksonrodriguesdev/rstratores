// Config John Deere para o engine de SEO por marca (src/lib/marca-seo.ts). Mantém os artigos de
// manutenção específicos (motor PowerTech, transmissão PowrQuad), com intervalos das tabelas
// oficiais JD América do Sul. Modelos = lista curada (o catálogo não tem aplicação por modelo).
import { M, SISTEMAS_PADRAO, piezasPadrao, type MarcaConfig, type MantM } from "../marca-seo";

const MANTENIMIENTO: MantM[] = [
  {
    slug: "filtros-y-aceites",
    titulo_es: "Filtros y aceites John Deere: cada cuántas horas cambiarlos",
    resumen_es:
      "Guía de intervalos de cambio de filtros y aceites para tractores John Deere, según las tablas de servicio de las líneas 5E, 6J y 6M para América del Sur.",
    secciones: [
      {
        h_es: "Filtro de aceite de motor",
        p_es: "Primera vez a las 100 horas. Luego cada 250 horas si no usás aceite John Deere Plus-50™ II, o cada 500 horas si lo usás (líneas 6M y similares).",
      },
      {
        h_es: "Filtros de combustible",
        p_es: "Cambio cada 250 y 500 horas. En zonas con combustible sucio, revisá el separador de agua más seguido.",
      },
      {
        h_es: "Filtro de aceite hidráulico / transmisión",
        p_es: "Primera vez a las 100 horas y después cada 750 y 1500 horas (líneas 5E y 6J).",
      },
      {
        h_es: "Filtro de aire de cabina",
        p_es: "Cada año o a las 1500 horas, lo que ocurra primero. El filtro de aire del motor se limpia a las 250/500 horas.",
      },
    ],
  },
  {
    slug: "mantenimiento-preventivo-por-horas",
    titulo_es: "Mantenimiento preventivo por horas: guía por horímetro",
    resumen_es:
      "El mantenimiento del tractor se rige por el horímetro, no por el calendario. Checklist de qué revisar en cada franja de horas.",
    secciones: [
      {
        h_es: "Cada día (10 horas)",
        p_es: "Nivel de aceite de motor y refrigerante, nivel de aceite hidráulico, presión de neumáticos, limpieza de la rejilla del radiador y vaciado del separador de agua del combustible.",
      },
      {
        h_es: "Cada 250 horas",
        p_es: "Cambio de aceite y filtro de motor, revisión de correas, engrase de puntos, filtros de combustible y nivel de electrolito de la batería.",
      },
      {
        h_es: "Cada 500 horas",
        p_es: "Filtros de combustible, revisión de frenos y embrague, holguras y estado de mangueras hidráulicas.",
      },
      {
        h_es: "Cada 1000–1500 horas",
        p_es: "Cambio de aceite hidráulico/transmisión y su filtro, refrigerante, filtro de aire de cabina y ajuste de válvulas del motor.",
      },
    ],
  },
  {
    slug: "motor-powertech",
    titulo_es: "Cuidados del motor PowerTech John Deere",
    resumen_es:
      "Buenas prácticas para alargar la vida del motor PowerTech de 4 y 6 cilindros: aceite, refrigerante, turbo y combustible.",
    secciones: [
      {
        h_es: "Aceite correcto",
        p_es: "Usá aceite John Deere Plus-50™ II o equivalente de la viscosidad indicada: permite estirar el intervalo de cambio y protege mejor el motor.",
      },
      {
        h_es: "Refrigeración",
        p_es: "Mantené la rejilla y el radiador limpios, el refrigerante en concentración correcta y revisá el ventilador y las mangueras.",
      },
      {
        h_es: "Turbo y admisión",
        p_es: "El filtro de aire tapado mata el turbo: respetá los intervalos y nunca dejes el motor a full carga en frío ni lo apagues caliente de golpe.",
      },
    ],
  },
  {
    slug: "transmision-powrquad",
    titulo_es: "Transmisión PowrQuad y embrague: mantenimiento",
    resumen_es:
      "Cómo cuidar la transmisión PowrQuad / AutoQuad y el embrague de tu John Deere y detectar el desgaste a tiempo.",
    secciones: [
      {
        h_es: "Aceite y filtro",
        p_es: "El aceite de transmisión/hidráulico es el mismo sistema: respetá el cambio a las 750/1500 horas y usá el aceite Hy-Gard indicado.",
      },
      {
        h_es: "Señales de desgaste del embrague",
        p_es: "Patinaje en carga, olor a quemado o pedal duro: conviene revisar disco, plato y rodamiento antes de que dañe el volante.",
      },
    ],
  },
  {
    slug: "sistema-hidraulico",
    titulo_es: "Sistema hidráulico y dirección: revisión",
    resumen_es:
      "El sistema hidráulico mueve el levante, la dirección y los implementos. Qué revisar para evitar fallas caras.",
    secciones: [
      {
        h_es: "Aceite y filtro",
        p_es: "Controlá el nivel en frío y cambiá aceite y filtro en el intervalo (primera vez 100 h, luego 750/1500 h). El aceite sucio arruina la bomba.",
      },
      {
        h_es: "Fugas y mangueras",
        p_es: "Revisá mangueras, acoples rápidos y cilindros: una fuga baja la fuerza de levante y contamina el sistema.",
      },
    ],
  },
];

export const JOHN_DEERE: MarcaConfig = {
  marca: "John Deere",
  slug: "john-deere",
  cor: "#2d6a1e",
  tagline_es:
    "Toda la línea: series 4000, 5E, 6000/6J, 6M, 7000/7J, 8R y 9R, motor PowerTech y transmisión PowrQuad.",
  texto_seo_es:
    "En AGRO PARTS trabajamos repuestos John Deere para tractores y cosechadoras de toda la línea: series clásicas 4000, 5000 y 6000, la línea 6J y 6M de Montenegro, las series 7000/7J, y los tractores grandes 8R y 9R. Motor PowerTech, transmisión PowrQuad y AutoQuad, eje de tracción (MFWD), sistema hidráulico, dirección, frenos, embrague, filtros, rodamientos, sellos y piezas de cosechadora — cada repuesto con su código original para que cotices rápido y sin errores. Micro-exportación desde Chuy con 0% de arancel Mercosur y entrega a todo Uruguay.",
  series: [
    {
      slug: "serie-4000",
      rotulo: "Serie 4000 (clásicos)",
      faixa: "80–150 hp · décadas de 1970–80",
      resumen_es:
        "Los clásicos John Deere 4030, 4230, 4430 y 4630 que siguen trabajando en el campo uruguayo. Repuestos de motor, transmisión, hidráulica, embrague y frenos con código original.",
    },
    {
      slug: "serie-5000",
      rotulo: "Serie 5000 (clásicos)",
      faixa: "tractores medianos · SLC-John Deere",
      resumen_es:
        "Tractores John Deere 5600, 5700, 5705 y 5725 fabricados por SLC-John Deere. Piezas de motor, transmisión, hidráulica, dirección y filtros.",
    },
    {
      slug: "serie-5e",
      rotulo: "Serie 5E (compactos / utilitarios)",
      faixa: "60–90 hp · 5060E a 5090E",
      resumen_es:
        "La línea compacta 5E (5060E, 5070E, 5078E, 5080E, 5090E y 5080EN), ideal para ganadería, lechería y tareas de finca. Repuestos de motor PowerTech, transmisión, hidráulica y filtros.",
    },
    {
      slug: "serie-6000",
      rotulo: "Serie 6000 / 6J",
      faixa: "90–210 hp · los más usados",
      resumen_es:
        "La serie más popular: clásicos 6300, 6400, 6600, 6605, 6615 y la línea 6J de Montenegro (6100J a 6210J). Repuestos de motor, transmisión PowrQuad, hidráulica, embrague y electrónica.",
    },
    {
      slug: "serie-6m",
      rotulo: "Serie 6M",
      faixa: "135–210 hp · 6135M a 6210M",
      resumen_es:
        "Serie 6M (6135M, 6155M, 6170M, 6190M, 6210M) con motor PowerTech PSS y transmisión PowrQuad/AutoQuad. Repuestos de motor, transmisión, hidráulica, frenos y eléctrica.",
    },
    {
      slug: "serie-7000",
      rotulo: "Serie 7000 / 7J",
      faixa: "150–240 hp · medianos-grandes",
      resumen_es:
        "Clásicos 7500, 7505, 7515, 7715 y 7815, más la línea 7J (7200J, 7215J, 7230J). Repuestos de motor PowerTech de 6 cilindros, transmisión, hidráulica y tracción.",
    },
    {
      slug: "serie-8r",
      rotulo: "Serie 8R / 8RT / 8RX (grandes)",
      faixa: "230–410 hp · alta potencia",
      resumen_es:
        "Tractores grandes 8R, 8RT (orugas) y 8RX, más los clásicos 8295R, 8320R y 8335R. Repuestos de motor PowerTech de 9.0 L, transmisión, hidráulica y rodado.",
    },
    {
      slug: "serie-9r",
      rotulo: "Serie 9R / 9RX (máxima potencia)",
      faixa: "370–620 hp · gran escala",
      resumen_es:
        "Los tractores más potentes: 9R, 9RT y 9RX (incluido el 9420R) para siembra y labranza a gran escala. Repuestos de motor PowerTech de 13.5 L, transmisión, hidráulica y tren de rodaje.",
    },
  ],
  modelos: [
    M("4030", "serie-4000", { hp: "80 hp" }),
    M("4230", "serie-4000", { hp: "100 hp" }),
    M("4430", "serie-4000", { hp: "125 hp" }),
    M("4630", "serie-4000", { hp: "150 hp" }),
    M("5600", "serie-5000"),
    M("5700", "serie-5000"),
    M("5705", "serie-5000"),
    M("5725", "serie-5000"),
    M("5060E", "serie-5e", { hp: "60 hp" }),
    M("5070E", "serie-5e", { hp: "70 hp" }),
    M("5078E", "serie-5e", { hp: "78 hp" }),
    M("5080E", "serie-5e", { hp: "80 hp" }),
    M("5080EN", "serie-5e", { hp: "80 hp", nota_es: "versión angosta (frutícola)" }),
    M("5090E", "serie-5e", { hp: "90 hp" }),
    M("6300", "serie-6000"),
    M("6400", "serie-6000"),
    M("6500", "serie-6000"),
    M("6600", "serie-6000"),
    M("6605", "serie-6000"),
    M("6615", "serie-6000"),
    M("6100J", "serie-6000", { hp: "100 hp" }),
    M("6110J", "serie-6000", { hp: "110 hp" }),
    M("6115J", "serie-6000", { hp: "115 hp" }),
    M("6125J", "serie-6000", { hp: "125 hp", motor: "PowerTech 4045 · 4 cil." }),
    M("6130J", "serie-6000", { hp: "130 hp" }),
    M("6135J", "serie-6000", { hp: "135 hp" }),
    M("6145J", "serie-6000", { hp: "145 hp" }),
    M("6150J", "serie-6000", { hp: "150 hp" }),
    M("6155J", "serie-6000", { hp: "155 hp" }),
    M("6210J", "serie-6000", { hp: "210 hp", motor: "6 cil." }),
    M("6135M", "serie-6m", { hp: "135 hp" }),
    M("6155M", "serie-6m", { hp: "155 hp" }),
    M("6170M", "serie-6m", { hp: "170 hp" }),
    M("6190M", "serie-6m", { hp: "190 hp" }),
    M("6210M", "serie-6m", { hp: "210 hp" }),
    M("7500", "serie-7000"),
    M("7505", "serie-7000"),
    M("7515", "serie-7000"),
    M("7715", "serie-7000"),
    M("7815", "serie-7000"),
    M("7200J", "serie-7000", { hp: "200 hp" }),
    M("7215J", "serie-7000", { hp: "237 hp", motor: "PowerTech 6.8 · 6 cil." }),
    M("7230J", "serie-7000", { hp: "230 hp" }),
    M("8295R", "serie-8r", { hp: "295 hp" }),
    M("8320R", "serie-8r", { hp: "320 hp" }),
    M("8335R", "serie-8r", { hp: "335 hp" }),
    M("8R 230", "serie-8r", { hp: "230 hp" }),
    M("8R 280", "serie-8r", { hp: "280 hp" }),
    M("8R 310", "serie-8r", { hp: "310 hp" }),
    M("8R 340", "serie-8r", { hp: "340 hp" }),
    M("8R 370", "serie-8r", { hp: "370 hp" }),
    M("8R 410", "serie-8r", { hp: "410 hp" }),
    M("8RT 340", "serie-8r", { hp: "340 hp", nota_es: "oruga" }),
    M("9420R", "serie-9r", { hp: "420 hp" }),
    M("9R 390", "serie-9r", { hp: "390 hp" }),
    M("9R 440", "serie-9r", { hp: "440 hp" }),
    M("9R 540", "serie-9r", { hp: "540 hp" }),
    M("9RX 640", "serie-9r", { hp: "640 hp", nota_es: "oruga 4 vías" }),
  ],
  sistemas: SISTEMAS_PADRAO,
  mantenimiento: MANTENIMIENTO,
  piezas: piezasPadrao(),
};
