// Guias de manutenção da linha de caminhões (espanhol, foco Uruguai). Conteúdo informacional de
// topo de funil (síntomas, intervalos por km, cómo identificar) que constrói autoridade tópica e
// linka para o catálogo de peças (/loja?linha=CAMINHOES&...) e para as páginas de sistema.
// Intervalos de referência da linha pesada; sempre com a ressalva do manual (DISCLAIMER_CAMION).

import { slugify } from "./seo-paginas";

export const DISCLAIMER_CAMION =
  "Los intervalos y valores son de referencia para la línea pesada y varían según la marca, el modelo, el año y las condiciones de uso. Confirmá siempre lo exacto en el manual del fabricante o con un servicio oficial.";

export type SeccionGuia = { h: string; p: string };
export type GuiaCamion = {
  slug: string;
  titulo: string; // H1 / <title>
  resumen: string; // meta description + intro
  // Categoria do catálogo (GRUPOS_CAMION.cat) para o CTA levar à loja já filtrada no sistema certo.
  cat?: string;
  secciones: SeccionGuia[];
  faq: { q: string; a: string }[];
};

export const MANTENIMIENTO_CAMION: GuiaCamion[] = [
  {
    slug: "filtros-y-aceites-cada-cuanto",
    titulo: "Filtros y aceites de camión: cada cuántos kilómetros cambiarlos",
    resumen:
      "Guía de intervalos de cambio de aceite y filtros para camiones de línea pesada, por kilometraje y por horas de motor. Qué cambiar, cuándo y por qué.",
    cat: "ELEMENTOS FILTROS",
    secciones: [
      {
        h: "Aceite y filtro de motor",
        p: "En la mayoría de los camiones el cambio va entre los 15.000 y 40.000 km según el aceite (mineral, semisintético o sintético) y el tipo de servicio. En trabajo severo (ruta de tierra, mucho ralentí, cargas pesadas) acortá el intervalo. Usá siempre el grado y la norma que pide el fabricante.",
      },
      {
        h: "Filtros de combustible y separador de agua",
        p: "Cambio cada 20.000 a 40.000 km. El separador de agua se drena seguido, sobre todo con gasoil de dudosa calidad: el agua y la suciedad arruinan bomba e inyectores, que son las reparaciones más caras del motor.",
      },
      {
        h: "Filtro de aire",
        p: "Revisión periódica y cambio según el indicador de restricción o cada 40.000/60.000 km. En caminos de tierra se ensucia mucho antes. Un filtro tapado quita potencia y sube el consumo; uno roto deja entrar polvo y desgasta cilindros.",
      },
      {
        h: "Aceite de caja y diferencial",
        p: "Cambio de referencia entre 60.000 y 120.000 km según el fabricante y el uso. Es un aceite distinto al del motor (valvulina), con su viscosidad específica. No mezclar tipos.",
      },
    ],
    faq: [
      {
        q: "¿Cada cuántos kilómetros se cambia el aceite de un camión?",
        a: "Depende del aceite y del servicio, pero suele ir entre 15.000 y 40.000 km. Con aceite sintético y servicio normal se alarga; en trabajo severo se acorta. El valor exacto lo da el manual del fabricante.",
      },
      {
        q: "¿Qué pasa si no cambio el filtro separador de agua?",
        a: "El agua y la suciedad del gasoil llegan a la bomba de alta y a los inyectores, que son las piezas más caras del sistema de inyección. Drenarlo seguido y cambiarlo a tiempo evita una reparación muy cara.",
      },
      {
        q: "¿Tienen filtros y aceites para mi camión?",
        a: "Sí, trabajamos filtros de aceite, combustible, aire y separador de agua para camiones multimarca, con código y aplicación. Pasanos la marca, el modelo y el motor por WhatsApp y te confirmamos la pieza.",
      },
    ],
  },
  {
    slug: "mantenimiento-preventivo-por-kilometraje",
    titulo: "Mantenimiento preventivo de camión por kilometraje: checklist",
    resumen:
      "Checklist de mantenimiento preventivo para camiones por franja de kilómetros: qué revisar y cambiar en cada servicio para evitar roturas en ruta.",
    secciones: [
      {
        h: "Cada día / antes de salir",
        p: "Nivel de aceite y refrigerante, nivel de agua del limpiaparabrisas, luces, presión de neumáticos, drenaje de tanques de aire y una vuelta visual buscando pérdidas de aceite, agua o aire.",
      },
      {
        h: "Cada 10.000 a 20.000 km",
        p: "Revisión de frenos (espesor de pastillas/lonas y estado de discos o campanas), tensión y estado de correas, estado de mangueras y abrazaderas, y engrase de crucetas y puntos del chasis.",
      },
      {
        h: "Cada 40.000 a 60.000 km",
        p: "Cambio de filtros de combustible y aire, revisión del embrague y de la caja, control de juego en terminales de dirección y en la suspensión, y revisión del sistema de aire (secador y válvulas).",
      },
      {
        h: "Cada 100.000 km o más",
        p: "Cambio de aceite de caja y diferencial, revisión profunda de turbo e intercooler, estado de la bomba de agua y del radiador, y control de holguras en cardán y crucetas.",
      },
    ],
    faq: [
      {
        q: "¿Qué mantenimiento necesita un camión para no romper en ruta?",
        a: "La mayoría de las roturas en ruta vienen de frenos, sistema de aire, refrigeración (bomba de agua, radiador, mangueras) y embrague. Un preventivo por kilometraje que controle esos puntos evita casi todas las paradas.",
      },
      {
        q: "¿Conviene guiarse por kilómetros o por tiempo?",
        a: "Por lo que llegue primero. Un camión que hace poco kilometraje igual necesita cambios por tiempo (el aceite y los filtros se degradan). Uno de mucho uso se guía por kilómetros.",
      },
    ],
  },
  {
    slug: "frenos-de-camion-sintomas",
    titulo: "Frenos de camión: pastillas, lonas y cuándo cambiarlas",
    resumen:
      "Cómo saber cuándo cambiar los frenos del camión: síntomas de pastillas y lonas gastadas, estado de discos y campanas, y piezas del sistema neumático de freno.",
    cat: "SISTEMA DE FREIO",
    secciones: [
      {
        h: "Síntomas de frenos gastados",
        p: "Ruido metálico al frenar, mayor distancia de frenado, pedal o válvula que responde tarde, vibración o tirón hacia un lado. Cualquiera de estos indica revisión inmediata.",
      },
      {
        h: "Pastillas, lonas, discos y campanas",
        p: "Las pastillas y lonas son material de desgaste y se cambian de a ejes completos. El disco o la campana también se miden: si están por debajo del espesor mínimo o muy ranurados, se rectifican o se cambian junto con las pastillas.",
      },
      {
        h: "Sistema neumático: válvulas y cilindros",
        p: "En el camión el freno es a aire: cilindros de freno (pulmones), válvula de pie, válvula relay y secador de aire. Una pérdida de aire o una válvula trancada deja el camión sin freno o con el freno de resorte aplicado.",
      },
    ],
    faq: [
      {
        q: "¿Cómo sé que tengo que cambiar los frenos del camión?",
        a: "Ruido metálico, más distancia de frenado, vibración o tirón al frenar son señales claras. Ante cualquiera, medí el espesor de pastillas/lonas y el estado de discos o campanas antes de salir a ruta.",
      },
      {
        q: "¿Las pastillas se cambian de a una rueda?",
        a: "No. Siempre de a eje completo (las dos ruedas del mismo eje) para que el frenado sea parejo. Conviene revisar también el disco o la campana en el mismo trabajo.",
      },
      {
        q: "¿Tienen repuestos de freno para camión?",
        a: "Sí: pastillas, lonas, cilindros, válvulas y kits de freno para camiones multimarca, con código y aplicación. Consultanos por WhatsApp con la marca y el modelo.",
      },
    ],
  },
  {
    slug: "embrague-de-camion-sintomas",
    titulo: "Embrague de camión: disco, plato, collarín y síntomas de desgaste",
    resumen:
      "Cómo detectar un embrague de camión gastado: patina, cuesta hacer los cambios o vibra. Qué incluye el kit (disco, plato, collarín) y cuándo cambiarlo.",
    cat: "EMBREAGEM",
    secciones: [
      {
        h: "Síntomas de embrague gastado",
        p: "El motor sube de vueltas pero el camión no acelera igual (patina), cuesta entrar los cambios, hay olor a quemado en subidas con carga o se siente vibración y ruido al pisar el pedal. Son señales de disco, plato o collarín en falla.",
      },
      {
        h: "Qué incluye el kit de embrague",
        p: "Normalmente disco, plato (prensa) y collarín o rodamiento de empuje. Se cambian juntos porque tienen vida útil parecida y abrir la caja dos veces cuesta mucho más que el ahorro de cambiar una sola pieza.",
      },
      {
        h: "Cuidados para que dure",
        p: "No apoyar el pie en el pedal al manejar, no sostener el camión en pendiente con el embrague (usar el freno) y hacer los cambios completos. El uso brusco es la causa más común de desgaste prematuro.",
      },
    ],
    faq: [
      {
        q: "¿Cómo sé si el embrague del camión está gastado?",
        a: "Si el motor acelera pero el camión no responde igual (patina), si cuesta pasar los cambios o hay olor a quemado en subida con carga, el embrague está en falla. Conviene revisarlo antes de que deje al camión parado.",
      },
      {
        q: "¿Se cambia solo el disco o el kit completo?",
        a: "Lo recomendable es el kit (disco, plato y collarín) porque se desgastan parejo y la mano de obra de abrir la caja es la parte cara. Cambiar solo el disco suele terminar en una segunda reparación pronto.",
      },
    ],
  },
  {
    slug: "sistema-de-aire-del-camion",
    titulo: "Sistema de aire del camión: compresor, secador y válvulas",
    resumen:
      "El aire comprimido mueve frenos, suspensión y accesorios del camión. Fallas comunes del compresor, el secador y las válvulas, y cómo evitar quedarse sin aire.",
    cat: "SISTEMA DE FREIO",
    secciones: [
      {
        h: "Para qué sirve el aire en el camión",
        p: "El aire comprimido acciona los frenos, la suspensión neumática, el bloqueo de diferencial y accesorios. Si el sistema pierde presión, el freno de resorte se aplica solo y el camión no arranca hasta recuperar aire: es una falla de seguridad.",
      },
      {
        h: "Compresor y secador de aire",
        p: "El compresor carga el sistema; el secador saca la humedad para que no llegue agua y aceite a las válvulas. Un secador vencido deja pasar agua, que oxida y tranca válvulas. Su cartucho se cambia como mantenimiento.",
      },
      {
        h: "Válvulas y pérdidas",
        p: "Válvula de pie, relay, de cuatro vías y reguladora reparten el aire. Un silbido permanente o un compresor que carga todo el tiempo indican pérdida: revisar mangueras, conexiones y válvulas antes de que deje el camión sin freno.",
      },
    ],
    faq: [
      {
        q: "¿Por qué el camión no suelta el freno al arrancar?",
        a: "Suele ser falta de presión de aire: hasta que el compresor no carga el sistema, el freno de resorte queda aplicado. Si tarda mucho o no carga, puede ser el compresor, una pérdida o una válvula trancada.",
      },
      {
        q: "¿Cada cuánto se cambia el secador de aire?",
        a: "El cartucho del secador se cambia como mantenimiento, según el fabricante y el uso. Un secador vencido deja pasar humedad al sistema y arruina válvulas, que son más caras de reemplazar.",
      },
    ],
  },
  {
    slug: "motor-y-turbo-sintomas",
    titulo: "Motor y turbo del camión: síntomas de turbina y consumo de aceite",
    resumen:
      "Señales de problemas en el motor y el turbo del camión: humo, pérdida de potencia, consumo de aceite y ruidos. Qué revisar antes de que el daño sea mayor.",
    cat: "MOTORES",
    secciones: [
      {
        h: "Síntomas de turbo en falla",
        p: "Humo azul (quema aceite) o negro (mala combustión), pérdida de potencia, un silbido o chillido agudo al acelerar y consumo de aceite alto. El turbo gira a miles de vueltas: una pequeña holgura o una fuga de aceite se agrava rápido.",
      },
      {
        h: "Consumo de aceite y humo",
        p: "Si el motor consume aceite sin pérdidas visibles, el aceite se está quemando: puede ser el turbo, los retenes de válvula o el desgaste de camisas y anillos. El color del humo ayuda a orientar el diagnóstico.",
      },
      {
        h: "Refrigeración e intercooler",
        p: "Un motor que se calienta pierde potencia y se daña. Revisá bomba de agua, radiador, mangueras y el intercooler (si pierde, baja el rendimiento del turbo). El sobrecalentamiento repetido deforma la culata.",
      },
    ],
    faq: [
      {
        q: "¿Qué significa el humo azul en un camión?",
        a: "Humo azul es aceite quemándose en la cámara. Las causas típicas son turbo con fuga de aceite, retenes de válvula gastados o desgaste de camisas y anillos. Conviene diagnosticarlo pronto para no dañar más el motor.",
      },
      {
        q: "¿El turbo se repara o se cambia?",
        a: "Depende del daño. Holguras leves o retenes pueden repararse con un kit; si el eje o las turbinas están dañados, se cambia. Es clave corregir la causa (aceite sucio, filtro de aire tapado) para que no se repita.",
      },
    ],
  },
  {
    slug: "suspension-y-direccion-camion",
    titulo: "Suspensión y dirección del camión: muelles, amortiguadores y terminales",
    resumen:
      "Cuándo cambiar muelles, amortiguadores, bujes y terminales de dirección del camión. Síntomas de desgaste que afectan el manejo, los neumáticos y la seguridad.",
    cat: "SUSPENSÃO",
    secciones: [
      {
        h: "Síntomas en la suspensión",
        p: "El camión rebota, se hamaca con carga, hace ruidos secos en los pozos o desgasta los neumáticos de forma despareja. Muelles vencidos o quebrados y amortiguadores agotados afectan la estabilidad y el frenado.",
      },
      {
        h: "Dirección: terminales, muñones y bujes",
        p: "Juego en el volante, el camión que se va de lado o un desgaste raro en las cubiertas delanteras indican terminales, muñones de dirección o bujes gastados. Es un punto de seguridad: no conviene dejarlo pasar.",
      },
      {
        h: "Alineación y neumáticos",
        p: "Después de cambiar piezas de dirección o suspensión siempre se alinea. Una alineación mal hecha o piezas gastadas comen cubiertas, que en un camión son un gasto importante.",
      },
    ],
    faq: [
      {
        q: "¿Cómo sé si la suspensión del camión está vencida?",
        a: "Si el camión rebota, se hamaca con carga, hace ruidos en los pozos o gasta los neumáticos de forma despareja, la suspensión (muelles o amortiguadores) está pidiendo cambio.",
      },
      {
        q: "¿Por qué se gasta raro una cubierta delantera?",
        a: "Suele ser por desgaste en terminales, muñones de dirección o bujes, o por falta de alineación. Son piezas de seguridad; conviene revisarlas y alinear al cambiarlas.",
      },
    ],
  },
];

export const guiaCamionPorSlug = (s: string) =>
  MANTENIMIENTO_CAMION.find((g) => g.slug === s) ?? null;

// Garante slug consistente (caso algum título mude e o slug não seja atualizado à mão).
export const slugGuiaCamion = (titulo: string) => slugify(titulo);
