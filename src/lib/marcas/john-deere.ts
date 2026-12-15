// Config John Deere para o engine de SEO por marca (src/lib/marca-seo.ts). Bilíngue (es Uruguai /
// pt Rio Grande do Sul). Mantém os artigos de manutenção específicos (motor PowerTech, transmissão
// PowrQuad), com intervalos das tabelas oficiais JD América do Sul. Modelos = lista curada (o
// catálogo não tem aplicação por modelo).
import { M, SISTEMAS_PADRAO, piezasPadrao, type MarcaConfig, type MantM } from "../marca-seo";
import { TODOS_LOCAIS_JD } from "./john-deere-locais";

const MANTENIMIENTO: MantM[] = [
  {
    slug: "filtros-y-aceites",
    titulo_es: "Filtros y aceites John Deere: cada cuántas horas cambiarlos",
    titulo_pt: "Filtros e óleos John Deere: de quantas em quantas horas trocar",
    resumen_es:
      "Guía de intervalos de cambio de filtros y aceites para tractores John Deere, según las tablas de servicio de las líneas 5E, 6J y 6M para América del Sur.",
    resumen_pt:
      "Guia de intervalos de troca de filtros e óleos para tratores John Deere, conforme as tabelas de serviço das linhas 5E, 6J e 6M para a América do Sul.",
    secciones: [
      {
        h_es: "Filtro de aceite de motor",
        p_es: "Primera vez a las 100 horas. Luego cada 250 horas si no usás aceite John Deere Plus-50™ II, o cada 500 horas si lo usás (líneas 6M y similares).",
        h_pt: "Filtro de óleo do motor",
        p_pt: "Primeira vez com 100 horas. Depois a cada 250 horas sem o óleo John Deere Plus-50™ II, ou a cada 500 horas usando ele (linhas 6M e similares).",
      },
      {
        h_es: "Filtros de combustible",
        p_es: "Cambio cada 250 y 500 horas. En zonas con combustible sucio, revisá el separador de agua más seguido.",
        h_pt: "Filtros de combustível",
        p_pt: "Troca a cada 250 e 500 horas. Com combustível sujo, drene o separador de água com mais frequência.",
      },
      {
        h_es: "Filtro de aceite hidráulico / transmisión",
        p_es: "Primera vez a las 100 horas y después cada 750 y 1500 horas (líneas 5E y 6J).",
        h_pt: "Filtro de óleo hidráulico / transmissão",
        p_pt: "Primeira vez com 100 horas e depois a cada 750 e 1500 horas (linhas 5E e 6J).",
      },
      {
        h_es: "Filtro de aire de cabina",
        p_es: "Cada año o a las 1500 horas, lo que ocurra primero. El filtro de aire del motor se limpia a las 250/500 horas.",
        h_pt: "Filtro de ar da cabine",
        p_pt: "A cada ano ou 1500 horas, o que vier primeiro. O filtro de ar do motor se limpa a cada 250/500 horas.",
      },
    ],
  },
  {
    slug: "mantenimiento-preventivo-por-horas",
    titulo_es: "Mantenimiento preventivo por horas: guía por horímetro",
    titulo_pt: "Manutenção preventiva por horas: guia pelo horímetro",
    resumen_es:
      "El mantenimiento del tractor se rige por el horímetro, no por el calendario. Checklist de qué revisar en cada franja de horas.",
    resumen_pt:
      "A manutenção do trator segue o horímetro, não o calendário. Checklist do que revisar em cada faixa de horas.",
    secciones: [
      {
        h_es: "Cada día (10 horas)",
        p_es: "Nivel de aceite de motor y refrigerante, nivel de aceite hidráulico, presión de neumáticos, limpieza de la rejilla del radiador y vaciado del separador de agua del combustible.",
        h_pt: "Todo dia (10 horas)",
        p_pt: "Nível de óleo do motor e líquido de arrefecimento, nível do óleo hidráulico, calibragem dos pneus, limpeza da grade do radiador e dreno do separador de água do combustível.",
      },
      {
        h_es: "Cada 250 horas",
        p_es: "Cambio de aceite y filtro de motor, revisión de correas, engrase de puntos, filtros de combustible y nivel de electrolito de la batería.",
        h_pt: "A cada 250 horas",
        p_pt: "Troca de óleo e filtro do motor, revisão das correias, lubrificação dos pontos, filtros de combustível e nível do eletrólito da bateria.",
      },
      {
        h_es: "Cada 500 horas",
        p_es: "Filtros de combustible, revisión de frenos y embrague, holguras y estado de mangueras hidráulicas.",
        h_pt: "A cada 500 horas",
        p_pt: "Filtros de combustível, revisão de freios e embreagem, folgas e estado das mangueiras hidráulicas.",
      },
      {
        h_es: "Cada 1000–1500 horas",
        p_es: "Cambio de aceite hidráulico/transmisión y su filtro, refrigerante, filtro de aire de cabina y ajuste de válvulas del motor.",
        h_pt: "A cada 1000–1500 horas",
        p_pt: "Troca de óleo hidráulico/transmissão e seu filtro, líquido de arrefecimento, filtro de ar da cabine e regulagem das válvulas do motor.",
      },
    ],
  },
  {
    slug: "motor-powertech",
    titulo_es: "Cuidados del motor PowerTech John Deere",
    titulo_pt: "Cuidados do motor PowerTech John Deere",
    resumen_es:
      "Buenas prácticas para alargar la vida del motor PowerTech de 4 y 6 cilindros: aceite, refrigerante, turbo y combustible.",
    resumen_pt:
      "Boas práticas para aumentar a vida útil do motor PowerTech de 4 e 6 cilindros: óleo, arrefecimento, turbo e combustível.",
    secciones: [
      {
        h_es: "Aceite correcto",
        p_es: "Usá aceite John Deere Plus-50™ II o equivalente de la viscosidad indicada: permite estirar el intervalo de cambio y protege mejor el motor.",
        h_pt: "Óleo correto",
        p_pt: "Use o óleo John Deere Plus-50™ II ou equivalente na viscosidade indicada: estende o intervalo de troca e protege melhor o motor.",
      },
      {
        h_es: "Refrigeración",
        p_es: "Mantené la rejilla y el radiador limpios, el refrigerante en concentración correcta y revisá el ventilador y las mangueras.",
        h_pt: "Arrefecimento",
        p_pt: "Mantenha a grade e o radiador limpos, o líquido de arrefecimento na concentração correta e verifique a ventoinha e as mangueiras.",
      },
      {
        h_es: "Turbo y admisión",
        p_es: "El filtro de aire tapado mata el turbo: respetá los intervalos y nunca dejes el motor a full carga en frío ni lo apagues caliente de golpe.",
        h_pt: "Turbo e admissão",
        p_pt: "Filtro de ar entupido mata o turbo: respeite os intervalos e nunca exija carga total com o motor frio nem o desligue quente de uma vez.",
      },
    ],
  },
  {
    slug: "transmision-powrquad",
    titulo_es: "Transmisión PowrQuad y embrague: mantenimiento",
    titulo_pt: "Transmissão PowrQuad e embreagem: manutenção",
    resumen_es:
      "Cómo cuidar la transmisión PowrQuad / AutoQuad y el embrague de tu John Deere y detectar el desgaste a tiempo.",
    resumen_pt:
      "Como cuidar da transmissão PowrQuad / AutoQuad e da embreagem do seu John Deere e detectar o desgaste a tempo.",
    secciones: [
      {
        h_es: "Aceite y filtro",
        p_es: "El aceite de transmisión/hidráulico es el mismo sistema: respetá el cambio a las 750/1500 horas y usá el aceite Hy-Gard indicado.",
        h_pt: "Óleo e filtro",
        p_pt: "O óleo de transmissão/hidráulico é o mesmo sistema: respeite a troca a cada 750/1500 horas e use o óleo Hy-Gard indicado.",
      },
      {
        h_es: "Señales de desgaste del embrague",
        p_es: "Patinaje en carga, olor a quemado o pedal duro: conviene revisar disco, plato y rodamiento antes de que dañe el volante.",
        h_pt: "Sinais de desgaste da embreagem",
        p_pt: "Patinagem em carga, cheiro de queimado ou pedal duro: revise disco, platô e rolamento antes que danifique o volante.",
      },
    ],
  },
  {
    slug: "sistema-hidraulico",
    titulo_es: "Sistema hidráulico y dirección: revisión",
    titulo_pt: "Sistema hidráulico e direção: revisão",
    resumen_es:
      "El sistema hidráulico mueve el levante, la dirección y los implementos. Qué revisar para evitar fallas caras.",
    resumen_pt:
      "O sistema hidráulico move o levante, a direção e os implementos. O que revisar para evitar falhas caras.",
    secciones: [
      {
        h_es: "Aceite y filtro",
        p_es: "Controlá el nivel en frío y cambiá aceite y filtro en el intervalo (primera vez 100 h, luego 750/1500 h). El aceite sucio arruina la bomba.",
        h_pt: "Óleo e filtro",
        p_pt: "Confira o nível a frio e troque óleo e filtro no intervalo (primeira vez 100 h, depois 750/1500 h). Óleo sujo acaba com a bomba.",
      },
      {
        h_es: "Fugas y mangueras",
        p_es: "Revisá mangueras, acoples rápidos y cilindros: una fuga baja la fuerza de levante y contamina el sistema.",
        h_pt: "Vazamentos e mangueiras",
        p_pt: "Revise mangueiras, engates rápidos e cilindros: um vazamento reduz a força de levante e contamina o sistema.",
      },
    ],
  },
  {
    slug: "sistema-electrico-y-bateria",
    titulo_es: "Sistema eléctrico John Deere: batería, alternador y arranque",
    titulo_pt: "Sistema elétrico John Deere: bateria, alternador e partida",
    resumen_es:
      "Cómo cuidar la batería, el alternador y el motor de arranque de tu tractor John Deere para que no te deje a pie en plena tarea.",
    resumen_pt:
      "Como cuidar da bateria, do alternador e do motor de partida do seu trator John Deere para não ficar na mão no meio da tarefa.",
    secciones: [
      {
        h_es: "Batería y bornes",
        p_es: "Mantené los bornes limpios y firmes, el nivel de electrolito correcto y la carga por encima de 12,4 V. En tractores con poco uso, una batería sulfatada es la causa número uno de que no arranque.",
        h_pt: "Bateria e bornes",
        p_pt: "Mantenha os bornes limpos e firmes, o nível do eletrólito correto e a carga acima de 12,4 V. Em tratores de pouco uso, a bateria sulfatada é a causa número um de não pegar.",
      },
      {
        h_es: "Alternador y correa",
        p_es: "Revisá la tensión y el estado de la correa: una correa floja o vidriada no carga bien y descarga la batería. Si las luces bajan de intensidad al acelerar, controlá el alternador.",
        h_pt: "Alternador e correia",
        p_pt: "Verifique a tensão e o estado da correia: correia frouxa ou vitrificada não carrega direito e descarrega a bateria. Se as luzes enfraquecem ao acelerar, confira o alternador.",
      },
      {
        h_es: "Motor de arranque y masas",
        p_es: "Un arranque lento muchas veces es cable o masa flojos, no el burro. Revisá las conexiones a chasis y motor antes de cambiar el motor de arranque.",
        h_pt: "Motor de partida e massas",
        p_pt: "Partida lenta muitas vezes é cabo ou massa (terra) frouxos, não o motor de partida. Revise as conexões ao chassi e ao motor antes de trocar a peça.",
      },
    ],
  },
  {
    slug: "neumaticos-y-lastre",
    titulo_es: "Neumáticos y lastre del tractor John Deere: presión y tracción",
    titulo_pt: "Pneus e lastro do trator John Deere: calibragem e tração",
    resumen_es:
      "La presión y el lastre correctos mejoran la tracción, bajan el consumo y evitan la compactación del suelo. Cómo ajustarlos en tu John Deere.",
    resumen_pt:
      "A calibragem e o lastro corretos melhoram a tração, reduzem o consumo e evitam a compactação do solo. Como ajustá-los no seu John Deere.",
    secciones: [
      {
        h_es: "Presión correcta",
        p_es: "Trabajá con la presión indicada para la carga y la tarea: inflada de más patina y compacta, inflada de menos daña la carcasa. Ajustá según sea tiro pesado o traslado.",
        h_pt: "Calibragem correta",
        p_pt: "Trabalhe com a pressão indicada para a carga e a tarefa: cheio demais patina e compacta, murcho demais danifica a carcaça. Ajuste conforme seja tração pesada ou deslocamento.",
      },
      {
        h_es: "Lastre: agua y pesos",
        p_es: "El lastre (agua en las cubiertas o contrapesos) mejora la tracción en tiro pesado, pero de más castiga transmisión y consumo. Buscá el equilibrio según el implemento.",
        h_pt: "Lastro: água e pesos",
        p_pt: "O lastro (água nos pneus ou contrapesos) melhora a tração na tração pesada, mas em excesso castiga a transmissão e o consumo. Busque o equilíbrio conforme o implemento.",
      },
      {
        h_es: "Desgaste y alineación",
        p_es: "Revisá el desgaste parejo de las garras y la convergencia del eje delantero. Un tren delantero desalineado come neumáticos caros y cansa la dirección.",
        h_pt: "Desgaste e alinhamento",
        p_pt: "Verifique o desgaste uniforme das garras e a convergência do eixo dianteiro. Um trem dianteiro desalinhado come pneus caros e cansa a direção.",
      },
    ],
  },
  {
    slug: "puesta-a-punto-para-la-zafra",
    titulo_es: "Puesta a punto para la zafra: checklist del tractor John Deere",
    titulo_pt: "Preparação para a safra: checklist do trator John Deere",
    resumen_es:
      "Antes de empezar la temporada conviene una revisión a fondo para no parar en plena siembra o cosecha. Checklist de puesta a punto del John Deere.",
    resumen_pt:
      "Antes de começar a temporada vale uma revisão a fundo para não parar no meio do plantio ou da colheita. Checklist de preparação do John Deere.",
    secciones: [
      {
        h_es: "Fluidos y filtros",
        p_es: "Cambiá aceite y filtros vencidos (motor, combustible, hidráulico y aire), revisá refrigerante y purgá el separador de agua. Empezar la zafra con filtros limpios evita paradas caras.",
        h_pt: "Fluidos e filtros",
        p_pt: "Troque óleo e filtros vencidos (motor, combustível, hidráulico e ar), confira o líquido de arrefecimento e drene o separador de água. Começar a safra com filtros limpos evita paradas caras.",
      },
      {
        h_es: "Transmisión, frenos y embrague",
        p_es: "Controlá el nivel de aceite de transmisión/hidráulico, el juego del embrague y el estado de los frenos. Son las fallas que más aparecen con el tractor exigido muchas horas seguidas.",
        h_pt: "Transmissão, freios e embreagem",
        p_pt: "Confira o nível do óleo de transmissão/hidráulico, a folga da embreagem e o estado dos freios. São as falhas que mais aparecem com o trator exigido muitas horas seguidas.",
      },
      {
        h_es: "Seguridad y desgaste",
        p_es: "Revisá luces, neumáticos, enganches, cardán y puntos de engrase. Una revisión de seguridad antes de arrancar la temporada previene accidentes y roturas en el peor momento.",
        h_pt: "Segurança e desgaste",
        p_pt: "Revise luzes, pneus, engates, cardã e pontos de lubrificação. Uma revisão de segurança antes de começar a temporada previne acidentes e quebras na pior hora.",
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
  tagline_pt:
    "Toda a linha: séries 4000, 5E, 6000/6J, 6M, 7000/7J, 8R e 9R, motor PowerTech e transmissão PowrQuad.",
  texto_seo_es:
    "En AGRO PARTS trabajamos repuestos John Deere para tractores y cosechadoras de toda la línea: series clásicas 4000, 5000 y 6000, la línea 6J y 6M de Montenegro, las series 7000/7J, y los tractores grandes 8R y 9R. Motor PowerTech, transmisión PowrQuad y AutoQuad, eje de tracción (MFWD), sistema hidráulico, dirección, frenos, embrague, filtros, rodamientos, sellos y piezas de cosechadora — cada repuesto con su código original para que cotices rápido y sin errores. Micro-exportación desde Chuy con 0% de arancel Mercosur y entrega a todo Uruguay.",
  texto_seo_pt:
    "Na AGRO PARTS trabalhamos com peças John Deere para tratores e colheitadeiras de toda a linha: séries clássicas 4000, 5000 e 6000, a linha 6J e 6M de Montenegro, as séries 7000/7J e os tratores grandes 8R e 9R. Motor PowerTech, transmissão PowrQuad e AutoQuad, eixo dianteiro de tração (TDA), sistema hidráulico, direção, freios, embreagem, filtros, rolamentos, retentores e peças de colheitadeira — cada peça com o código original para você orçar rápido e sem erro. Atendemos produtores de todo o Rio Grande do Sul, com nota fiscal e envio por transportadora.",
  series: [
    {
      slug: "serie-4000",
      rotulo: "Serie 4000 (clásicos)",
      faixa: "80–150 hp · décadas de 1970–80",
      resumen_es:
        "Los clásicos John Deere 4030, 4230, 4430 y 4630 que siguen trabajando en el campo uruguayo. Repuestos de motor, transmisión, hidráulica, embrague y frenos con código original.",
      resumen_pt:
        "Os clássicos John Deere 4030, 4230, 4430 e 4630 que seguem trabalhando no campo gaúcho. Peças de motor, transmissão, hidráulica, embreagem e freios com código original.",
    },
    {
      slug: "serie-5000",
      rotulo: "Serie 5000 (clásicos)",
      faixa: "tractores medianos · SLC-John Deere",
      resumen_es:
        "Tractores John Deere 5600, 5700, 5705 y 5725 fabricados por SLC-John Deere. Piezas de motor, transmisión, hidráulica, dirección y filtros.",
      resumen_pt:
        "Tratores John Deere 5600, 5700, 5705 e 5725 fabricados pela SLC-John Deere. Peças de motor, transmissão, hidráulica, direção e filtros.",
    },
    {
      slug: "serie-5e",
      rotulo: "Serie 5E (compactos / utilitarios)",
      faixa: "60–90 hp · 5060E a 5090E",
      resumen_es:
        "La línea compacta 5E (5060E, 5070E, 5078E, 5080E, 5090E y 5080EN), ideal para ganadería, lechería y tareas de finca. Repuestos de motor PowerTech, transmisión, hidráulica y filtros.",
      resumen_pt:
        "A linha compacta 5E (5060E, 5070E, 5078E, 5080E, 5090E e 5080EN), ideal para pecuária, leite e trabalhos na propriedade. Peças de motor PowerTech, transmissão, hidráulica e filtros.",
    },
    {
      slug: "serie-6000",
      rotulo: "Serie 6000 / 6J",
      faixa: "90–210 hp · los más usados",
      resumen_es:
        "La serie más popular: clásicos 6300, 6400, 6600, 6605, 6615 y la línea 6J de Montenegro (6100J a 6210J). Repuestos de motor, transmisión PowrQuad, hidráulica, embrague y electrónica.",
      resumen_pt:
        "A série mais popular: clássicos 6300, 6400, 6600, 6605, 6615 e a linha 6J de Montenegro (6100J a 6210J). Peças de motor, transmissão PowrQuad, hidráulica, embreagem e eletrônica.",
    },
    {
      slug: "serie-6m",
      rotulo: "Serie 6M",
      faixa: "135–210 hp · 6135M a 6210M",
      resumen_es:
        "Serie 6M (6135M, 6155M, 6170M, 6190M, 6210M) con motor PowerTech PSS y transmisión PowrQuad/AutoQuad. Repuestos de motor, transmisión, hidráulica, frenos y eléctrica.",
      resumen_pt:
        "Série 6M (6135M, 6155M, 6170M, 6190M, 6210M) com motor PowerTech PSS e transmissão PowrQuad/AutoQuad. Peças de motor, transmissão, hidráulica, freios e elétrica.",
    },
    {
      slug: "serie-7000",
      rotulo: "Serie 7000 / 7J",
      faixa: "150–240 hp · medianos-grandes",
      resumen_es:
        "Clásicos 7500, 7505, 7515, 7715 y 7815, más la línea 7J (7200J, 7215J, 7230J). Repuestos de motor PowerTech de 6 cilindros, transmisión, hidráulica y tracción.",
      resumen_pt:
        "Clássicos 7500, 7505, 7515, 7715 e 7815, mais a linha 7J (7200J, 7215J, 7230J). Peças de motor PowerTech de 6 cilindros, transmissão, hidráulica e tração.",
    },
    {
      slug: "serie-8r",
      rotulo: "Serie 8R / 8RT / 8RX (grandes)",
      faixa: "230–410 hp · alta potencia",
      resumen_es:
        "Tractores grandes 8R, 8RT (orugas) y 8RX, más los clásicos 8295R, 8320R y 8335R. Repuestos de motor PowerTech de 9.0 L, transmisión, hidráulica y rodado.",
      resumen_pt:
        "Tratores grandes 8R, 8RT (esteiras) e 8RX, mais os clássicos 8295R, 8320R e 8335R. Peças de motor PowerTech de 9.0 L, transmissão, hidráulica e rodado.",
    },
    {
      slug: "serie-9r",
      rotulo: "Serie 9R / 9RX (máxima potencia)",
      faixa: "370–620 hp · gran escala",
      resumen_es:
        "Los tractores más potentes: 9R, 9RT y 9RX (incluido el 9420R) para siembra y labranza a gran escala. Repuestos de motor PowerTech de 13.5 L, transmisión, hidráulica y tren de rodaje.",
      resumen_pt:
        "Os tratores mais potentes: 9R, 9RT e 9RX (incluindo o 9420R) para plantio e preparo em grande escala. Peças de motor PowerTech de 13.5 L, transmissão, hidráulica e material rodante.",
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
  locais: TODOS_LOCAIS_JD,
};
