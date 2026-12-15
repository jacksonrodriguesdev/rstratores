// Config John Deere para o engine de SEO por marca (src/lib/marca-seo.ts). Bilíngue (es Uruguai /
// pt Rio Grande do Sul). Mantém os artigos de manutenção específicos (motor PowerTech, transmissão
// PowrQuad), com intervalos das tabelas oficiais JD América do Sul. Modelos = lista curada (o
// catálogo não tem aplicação por modelo).
import { M, SISTEMAS_PADRAO, piezasPadrao, type MarcaConfig, type MantM } from "../marca-seo";
import { TODOS_LOCAIS_JD } from "./john-deere-locais";
import { GUIAS_JD } from "./john-deere-guias";

const MANTENIMIENTO: MantM[] = [
  {
    slug: "filtros-y-aceites",
    categoria: "lubricantes",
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
    categoria: "motor",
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
    categoria: "transmision",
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
    categoria: "hidraulica",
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
    categoria: "electrica",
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
  {
    slug: "tipos-de-transmision-john-deere",
    categoria: "transmision",
    titulo_es: "Tipos de transmisión (cambio) John Deere: cuál lleva tu tractor",
    titulo_pt: "Tipos de transmissão (câmbio) John Deere: qual o seu trator usa",
    resumen_es:
      "Guía de las transmisiones John Deere —SyncShuttle, PowrQuad, AutoQuad, CommandQuad, PowrShift e IVT/AutoPowr—: qué son, en qué serie van y cómo se manejan.",
    resumen_pt:
      "Guia das transmissões John Deere —SyncShuttle, PowrQuad, AutoQuad, CommandQuad, PowrShift e IVT/AutoPowr—: o que são, em que série vão e como funcionam.",
    secciones: [
      {
        h_es: "SyncShuttle (sincronizada)",
        p_es: "Cambio sincronizado con inversor, común en la serie 5E y tractores de entrada. Las marchas se cambian con el tractor detenido o casi; es simple, robusto y barato de mantener.",
        h_pt: "SyncShuttle (sincronizada)",
        p_pt: "Câmbio sincronizado com inversor, comum na série 5E e nos tratores de entrada. As marchas trocam com o trator parado ou quase; é simples, robusto e barato de manter.",
      },
      {
        h_es: "PowrQuad y AutoQuad",
        p_es: "Las más usadas en la serie 6: PowrQuad Plus y AutoQuad Plus suman 4 marchas bajo carga (powershift) dentro de cada rango, sin pisar el embrague. AutoQuad además cambia solo entre esas 4.",
        h_pt: "PowrQuad e AutoQuad",
        p_pt: "As mais usadas na série 6: PowrQuad Plus e AutoQuad Plus somam 4 marchas sob carga (powershift) dentro de cada faixa, sem pisar a embreagem. A AutoQuad ainda troca sozinha entre essas 4.",
      },
      {
        h_es: "CommandQuad y PowrShift",
        p_es: "CommandQuad es un powershift de 4 marchas con palanca electrohidráulica. Los PowrShift (series mayores) cambian todas las marchas bajo carga, ideales para alta potencia y tiro pesado.",
        h_pt: "CommandQuad e PowrShift",
        p_pt: "A CommandQuad é um powershift de 4 marchas com alavanca eletro-hidráulica. As PowrShift (séries maiores) trocam todas as marchas sob carga, ideais para alta potência e tração pesada.",
      },
      {
        h_es: "IVT / AutoPowr (continua)",
        p_es: "La transmisión continua (IVT/AutoPowr) no tiene marchas fijas: varía la relación de forma continua para mantener el motor en su régimen óptimo. Da el mejor confort y eficiencia, pero es la más cara y delicada de reparar.",
        h_pt: "IVT / AutoPowr (contínua)",
        p_pt: "A transmissão contínua (IVT/AutoPowr) não tem marchas fixas: varia a relação de forma contínua para manter o motor no regime ótimo. Dá o melhor conforto e eficiência, mas é a mais cara e delicada de reparar.",
      },
      {
        h_es: "Cómo saber cuál tenés",
        p_es: "Mirá la palanca y el tablero: letras A/B/C/D con botones + / − indican PowrQuad/AutoQuad; una sola palanca proporcional sin marchas, IVT. Ante la duda, el número de modelo y el VIN lo confirman.",
        h_pt: "Como saber qual é a sua",
        p_pt: "Olhe a alavanca e o painel: letras A/B/C/D com botões + / − indicam PowrQuad/AutoQuad; uma única alavanca proporcional sem marchas, IVT. Na dúvida, o número do modelo e o chassi confirmam.",
      },
    ],
  },
  {
    slug: "cambio-de-aceite-de-transmision",
    categoria: "transmision",
    titulo_es: "Cambio de aceite y filtros de la transmisión John Deere",
    titulo_pt: "Troca de óleo e filtros da transmissão John Deere",
    resumen_es:
      "Cómo y cuándo cambiar el aceite transmisión-hidráulico de tu John Deere, qué filtros lleva y qué revisar para que el cambio dure.",
    resumen_pt:
      "Como e quando trocar o óleo transmissão-hidráulico do seu John Deere, quais filtros leva e o que revisar para o câmbio durar.",
    secciones: [
      {
        h_es: "Un solo aceite para mucho",
        p_es: "En la mayoría de los John Deere el mismo aceite (tipo Hy-Gard) lubrica transmisión, diferencial, embrague húmedo, frenos e hidráulica. Por eso su estado afecta a todo el tren de fuerza a la vez.",
        h_pt: "Um só óleo para muita coisa",
        p_pt: "Na maioria dos John Deere o mesmo óleo (tipo Hy-Gard) lubrifica transmissão, diferencial, embreagem úmida, freios e hidráulica. Por isso o estado dele afeta todo o trem de força ao mesmo tempo.",
      },
      {
        h_es: "Intervalo orientativo",
        p_es: "El cambio suele rondar las 1.500 horas (o un plazo en años), pero depende del modelo y del uso. Confirmá el intervalo exacto en el manual del operador de tu tractor.",
        h_pt: "Intervalo orientativo",
        p_pt: "A troca costuma ficar em torno de 1.500 horas (ou um prazo em anos), mas depende do modelo e do uso. Confirme o intervalo exato no manual do operador do seu trator.",
      },
      {
        h_es: "Los filtros",
        p_es: "La transmisión-hidráulica lleva filtros propios (de aceite hidráulico/trans y, en algunos, de succión). Cambialos junto con el aceite: un filtro tapado baja la presión y castiga bombas y embragues.",
        h_pt: "Os filtros",
        p_pt: "A transmissão-hidráulica tem filtros próprios (de óleo hidráulico/transmissão e, em alguns, de sucção). Troque-os junto com o óleo: um filtro entupido baixa a pressão e castiga bombas e embreagens.",
      },
      {
        h_es: "Síntomas de aceite gastado",
        p_es: "Cambios duros o que patinan, hidráulica lenta, ruido en frío o espuma en la varilla son señales de aceite vencido o nivel bajo. Nunca mezcles tipos de aceite distintos.",
        h_pt: "Sintomas de óleo gasto",
        p_pt: "Trocas duras ou que patinam, hidráulica lenta, ruído a frio ou espuma na vareta são sinais de óleo vencido ou nível baixo. Nunca misture tipos de óleo diferentes.",
      },
    ],
  },
  {
    slug: "potencia-por-modelo-john-deere",
    categoria: "motor",
    titulo_es: "Potencia (hp) de los tractores John Deere por serie",
    titulo_pt: "Potência (cv) dos tratores John Deere por série",
    resumen_es:
      "Tabla orientativa de potencia por serie John Deere —de los compactos 5E a los 8R— y qué motor PowerTech lleva cada familia.",
    resumen_pt:
      "Tabela orientativa de potência por série John Deere —dos compactos 5E aos 8R— e qual motor PowerTech cada família usa.",
    secciones: [
      {
        h_es: "Compactos y utilitarios (5E)",
        p_es: "La serie 5E arranca en el entorno de los 50–100 hp, con motor PowerTech de 3 y 4 cilindros. Son los tractores de granja, lechería y tareas livianas.",
        h_pt: "Compactos e utilitários (5E)",
        p_pt: "A série 5E começa na faixa de 50–100 cv, com motor PowerTech de 3 e 4 cilindros. São os tratores de granja, leite e tarefas leves.",
      },
      {
        h_es: "Serie 6 (6J / 6M)",
        p_es: "El grueso del campo: las series 6000/6J y 6M van aproximadamente de 90 a 210 hp, con motores PowerTech de 4 y 6 cilindros. Es la familia más usada en Uruguay.",
        h_pt: "Série 6 (6J / 6M)",
        p_pt: "O grosso do campo: as séries 6000/6J e 6M vão aproximadamente de 90 a 210 cv, com motores PowerTech de 4 e 6 cilindros. É a família mais usada no Uruguai e no RS.",
      },
      {
        h_es: "Serie 7 (7J) y mayores",
        p_es: "La serie 7J se ubica por encima, en el orden de 180–250 hp, para agricultura de escala y tiro pesado.",
        h_pt: "Série 7 (7J) e maiores",
        p_pt: "A série 7J fica acima, na ordem de 180–250 cv, para agricultura de escala e tração pesada.",
      },
      {
        h_es: "Serie 8R y tope de gama",
        p_es: "Los 8R superan los 300 hp y llegan bastante más arriba, pensados para grandes superficies de siembra directa. Aclaración: las cifras son orientativas; la potencia exacta depende del modelo y el año, así que buscala por el número de modelo.",
        h_pt: "Série 8R e topo de linha",
        p_pt: "Os 8R passam de 300 cv e vão bem mais alto, pensados para grandes áreas de plantio direto. Observação: os números são orientativos; a potência exata depende do modelo e do ano, então confira pelo número do modelo.",
      },
    ],
  },
  {
    slug: "chip-tuning-john-deere",
    categoria: "repotenciacion",
    titulo_es: "Chip tuning / repotenciación John Deere: cómo funciona",
    titulo_pt: "Chip tuning / repotenciação John Deere: como funciona",
    resumen_es:
      "Qué es subir la potencia de un John Deere por software, las formas de hacerlo y las ganancias típicas —explicado claro y con los cuidados que hay que tener.",
    resumen_pt:
      "O que é aumentar a potência de um John Deere por software, as formas de fazer e os ganhos típicos —explicado de forma clara e com os cuidados necessários.",
    secciones: [
      {
        h_es: "Qué es",
        p_es: "La repotenciación ('chipear') ajusta la gestión electrónica del motor para entregar más par y potencia: más combustible y, en los turbo, más presión de soplado, siempre dentro de los márgenes del motor.",
        h_pt: "O que é",
        p_pt: "A repotenciação ('chipar') ajusta o gerenciamento eletrônico do motor para entregar mais torque e potência: mais combustível e, nos turbo, mais pressão de sopro, sempre dentro dos limites do motor.",
      },
      {
        h_es: "Remap o módulo",
        p_es: "Hay dos caminos: reprogramar la central (remap), que modifica el mapa original, o instalar un módulo que se intercala en los sensores. El remap es más fino; el módulo es reversible al quitarlo.",
        h_pt: "Remap ou módulo",
        p_pt: "Há dois caminhos: reprogramar a central (remap), que altera o mapa original, ou instalar um módulo intercalado nos sensores. O remap é mais fino; o módulo é reversível ao ser retirado.",
      },
      {
        h_es: "Ganancias típicas",
        p_es: "Según el modelo y el estado, se habla de subas del orden del 10–20% de potencia y par. Depende del motor: un mismo bloque puede tener varias versiones de fábrica, y ahí está el margen real.",
        h_pt: "Ganhos típicos",
        p_pt: "Conforme o modelo e o estado, fala-se em ganhos da ordem de 10–20% de potência e torque. Depende do motor: um mesmo bloco pode ter várias versões de fábrica, e é aí que está a margem real.",
      },
      {
        h_es: "El margen de las versiones",
        p_es: "Muchos motores PowerTech comparten bloque entre modelos de distinta potencia: de fábrica ya vienen limitados por software. Por eso una versión de menor hp suele admitir acercarse a la de mayor hp del mismo bloque.",
        h_pt: "A margem das versões",
        p_pt: "Muitos motores PowerTech compartilham o bloco entre modelos de potência diferente: de fábrica já vêm limitados por software. Por isso uma versão de menor cv costuma admitir chegar perto da de maior cv do mesmo bloco.",
      },
      {
        h_es: "Antes de hacerlo",
        p_es: "Hacelo con un servicio serio, con el tractor sano (inyección, turbo, refrigeración y embrague en condiciones) y entendiendo los cuidados: mirá la guía de qué modelos lo aceptan y sus riesgos.",
        h_pt: "Antes de fazer",
        p_pt: "Faça com um serviço sério, com o trator saudável (injeção, turbo, arrefecimento e embreagem em dia) e entendendo os cuidados: veja o guia de quais modelos aceitam e seus riscos.",
      },
    ],
  },
  {
    slug: "que-john-deere-aceptan-chip",
    categoria: "repotenciacion",
    titulo_es: "Qué John Deere aceptan chip tuning (y los riesgos)",
    titulo_pt: "Quais John Deere aceitam chip tuning (e os riscos)",
    resumen_es:
      "No todos los tractores se repotencian igual: cuáles aceptan reprogramación, cuáles no, y los riesgos reales en garantía, emisiones y mecánica.",
    resumen_pt:
      "Nem todos os tratores se repotenciam igual: quais aceitam reprogramação, quais não, e os riscos reais em garantia, emissões e mecânica.",
    secciones: [
      {
        h_es: "Los que aceptan remap",
        p_es: "Los John Deere con motor electrónico common-rail (PowerTech con inyección gestionada por central, de los años 2000 en adelante) son los que admiten reprogramación o módulo.",
        h_pt: "Os que aceitam remap",
        p_pt: "Os John Deere com motor eletrônico common-rail (PowerTech com injeção gerenciada por central, dos anos 2000 em diante) são os que admitem reprogramação ou módulo.",
      },
      {
        h_es: "Los mecánicos",
        p_es: "Los tractores viejos con bomba inyectora mecánica no se 'chipean' por software: ahí la potencia se toca por regulación de la bomba, algo mecánico y delicado que conviene dejar a un especialista en inyección.",
        h_pt: "Os mecânicos",
        p_pt: "Os tratores antigos com bomba injetora mecânica não se 'chipam' por software: ali a potência se mexe pela regulagem da bomba, algo mecânico e delicado que convém deixar com um especialista em injeção.",
      },
      {
        h_es: "Riesgo de garantía y emisiones",
        p_es: "Modificar el motor puede anular la garantía de fábrica y, en motores con control de emisiones (EGR/DPF/SCR), interferir con esos sistemas. Es un dato a tener en cuenta por normativa y por costo.",
        h_pt: "Risco de garantia e emissões",
        p_pt: "Modificar o motor pode anular a garantia de fábrica e, em motores com controle de emissões (EGR/DPF/SCR), interferir nesses sistemas. É um ponto a considerar por norma e por custo.",
      },
      {
        h_es: "Riesgo mecánico",
        p_es: "Más par exige más al embrague, la transmisión, el turbo y la refrigeración. Una suba exagerada acorta la vida de esos componentes; una suba moderada y bien hecha es mucho más segura.",
        h_pt: "Risco mecânico",
        p_pt: "Mais torque exige mais da embreagem, da transmissão, do turbo e do arrefecimento. Um aumento exagerado encurta a vida desses componentes; um aumento moderado e bem feito é bem mais seguro.",
      },
      {
        h_es: "Nuestra recomendación",
        p_es: "Repotenciá con criterio y el mantenimiento al día. Si vas a hacerlo, reforzá filtros, aceite y refrigeración, y tené a mano los repuestos de desgaste (embrague, turbo) que pasan a trabajar más exigidos.",
        h_pt: "Nossa recomendação",
        p_pt: "Repotencie com critério e a manutenção em dia. Se for fazer, reforce filtros, óleo e arrefecimento, e tenha à mão as peças de desgaste (embreagem, turbo) que passam a trabalhar mais exigidas.",
      },
    ],
  },
  {
    slug: "lubricantes-john-deere",
    categoria: "lubricantes",
    titulo_es: "Qué lubricantes usar en tu John Deere (aceites y grasas)",
    titulo_pt: "Quais lubrificantes usar no seu John Deere (óleos e graxas)",
    resumen_es:
      "Guía rápida de los lubricantes John Deere —motor, transmisión-hidráulica, refrigerante y grasa— y cómo elegir la viscosidad según el clima.",
    resumen_pt:
      "Guia rápido dos lubrificantes John Deere —motor, transmissão-hidráulica, arrefecimento e graxa— e como escolher a viscosidade conforme o clima.",
    secciones: [
      {
        h_es: "Aceite de motor",
        p_es: "Para el motor, aceite de la especificación que pide el fabricante (gama Plus-50 II o un equivalente de nivel CK-4/CJ-4), en la viscosidad adecuada al clima. Es el que trabaja más caliente y exigido.",
        h_pt: "Óleo de motor",
        p_pt: "Para o motor, óleo da especificação que o fabricante pede (linha Plus-50 II ou um equivalente de nível CK-4/CJ-4), na viscosidade adequada ao clima. É o que trabalha mais quente e exigido.",
      },
      {
        h_es: "Aceite transmisión-hidráulico",
        p_es: "Para transmisión, hidráulica, frenos y embrague húmedo se usa un aceite tipo Hy-Gard (especificaciones J20C / J20D). El J20D, de baja viscosidad, ayuda en los arranques en frío.",
        h_pt: "Óleo transmissão-hidráulico",
        p_pt: "Para transmissão, hidráulica, freios e embreagem úmida usa-se um óleo tipo Hy-Gard (especificações J20C / J20D). O J20D, de baixa viscosidade, ajuda nas partidas a frio.",
      },
      {
        h_es: "Refrigerante",
        p_es: "El sistema de enfriamiento pide un refrigerante de larga duración (tipo Cool-Gard II), ya diluido o mezclado en la proporción correcta: protege contra corrosión y cavitación de camisas.",
        h_pt: "Líquido de arrefecimento",
        p_pt: "O sistema de arrefecimento pede um líquido de longa duração (tipo Cool-Gard II), já diluído ou misturado na proporção correta: protege contra corrosão e cavitação das camisas.",
      },
      {
        h_es: "Grasa",
        p_es: "Para engrase de bujes, crucetas y articulaciones, una grasa de calidad (tipo Grease-Gard o equivalente NLGI 2). Respetá los puntos y la frecuencia de engrase del manual.",
        h_pt: "Graxa",
        p_pt: "Para lubrificar buchas, cruzetas e articulações, uma graxa de qualidade (tipo Grease-Gard ou equivalente NLGI 2). Respeite os pontos e a frequência de lubrificação do manual.",
      },
      {
        h_es: "Ojo con mezclar",
        p_es: "No mezcles especificaciones distintas ni uses un hidráulico común donde va Hy-Gard: el embrague y los frenos húmedos dependen de las propiedades de fricción de ese aceite. La viscosidad correcta depende de tu zona y estación.",
        h_pt: "Cuidado ao misturar",
        p_pt: "Não misture especificações diferentes nem use um hidráulico comum onde vai Hy-Gard: a embreagem e os freios úmidos dependem das propriedades de atrito desse óleo. A viscosidade certa depende da sua região e estação.",
      },
    ],
  },
  {
    slug: "liquido-de-embrague-y-frenos",
    categoria: "lubricantes",
    titulo_es: "Líquido de embrague y frenos en John Deere: qué lleva",
    titulo_pt: "Líquido de embreagem e freios no John Deere: o que usar",
    resumen_es:
      "En los John Deere modernos el embrague y los frenos suelen ser húmedos y comparten el aceite de la transmisión: qué significa y qué revisar.",
    resumen_pt:
      "Nos John Deere modernos a embreagem e os freios costumam ser úmidos e compartilham o óleo da transmissão: o que isso significa e o que revisar.",
    secciones: [
      {
        h_es: "Embrague húmedo",
        p_es: "La mayoría de los John Deere con PowrQuad/AutoQuad usan embragues húmedos (discos bañados en aceite) que se accionan hidráulicamente con el mismo aceite tipo Hy-Gard de la transmisión. No hay un 'líquido de embrague' aparte.",
        h_pt: "Embreagem úmida",
        p_pt: "A maioria dos John Deere com PowrQuad/AutoQuad usa embreagens úmidas (discos banhados em óleo) acionadas hidraulicamente pelo mesmo óleo tipo Hy-Gard da transmissão. Não há um 'líquido de embreagem' à parte.",
      },
      {
        h_es: "Frenos húmedos",
        p_es: "Los frenos suelen ser de discos en baño de aceite dentro del eje, también servidos por ese aceite. Por eso el nivel y el estado del Hy-Gard afectan al frenado y al accionamiento del embrague.",
        h_pt: "Freios úmidos",
        p_pt: "Os freios costumam ser de discos em banho de óleo dentro do eixo, também servidos por esse óleo. Por isso o nível e o estado do Hy-Gard afetam a frenagem e o acionamento da embreagem.",
      },
      {
        h_es: "Tractores con circuito aparte",
        p_es: "Algunos modelos (y equipos viejos) tienen depósito y líquido de frenos propio; ahí sí hay que respetar el fluido que indica el manual. Verificá cuál es tu caso antes de rellenar.",
        h_pt: "Tratores com circuito à parte",
        p_pt: "Alguns modelos (e equipamentos antigos) têm reservatório e fluido de freio próprio; aí sim é preciso respeitar o fluido que o manual indica. Verifique qual é o seu caso antes de completar.",
      },
      {
        h_es: "Qué revisar",
        p_es: "Nivel correcto, sin agua ni espuma y sin pérdidas en mandos y cilindros. Pedal esponjoso, frenado dispar o embrague que patina suelen ser nivel bajo, aire o aceite vencido.",
        h_pt: "O que revisar",
        p_pt: "Nível correto, sem água nem espuma e sem vazamentos em comandos e cilindros. Pedal esponjoso, frenagem desigual ou embreagem que patina costumam ser nível baixo, ar ou óleo vencido.",
      },
    ],
  },
  {
    slug: "sistema-electrico-y-esquemas",
    categoria: "electrica",
    titulo_es: "Sistema eléctrico John Deere: cómo leer el esquema y buscar fallas",
    titulo_pt: "Sistema elétrico John Deere: como ler o esquema e achar falhas",
    resumen_es:
      "Cómo orientarte en el sistema eléctrico de un John Deere —masas, fusibles, relés y sensores— y cómo encarar un diagrama para encontrar la falla.",
    resumen_pt:
      "Como se orientar no sistema elétrico de um John Deere —massas, fusíveis, relés e sensores— e como encarar um diagrama para achar a falha.",
    secciones: [
      {
        h_es: "Empezá por lo simple",
        p_es: "Antes del diagrama: batería cargada, bornes y masas limpios y firmes, y fusibles sanos. La mayoría de las 'fallas eléctricas' son una masa floja o un fusible/relé en mal estado.",
        h_pt: "Comece pelo simples",
        p_pt: "Antes do diagrama: bateria carregada, bornes e massas limpos e firmes, e fusíveis bons. A maioria das 'falhas elétricas' é uma massa frouxa ou um fusível/relé em mau estado.",
      },
      {
        h_es: "Cómo leer el esquema",
        p_es: "El diagrama se lee siguiendo el circuito desde la alimentación (+) hasta la masa (−), pasando por el fusible, el relé, el consumidor y el interruptor. Los colores y números de cable te guían de conector en conector.",
        h_pt: "Como ler o esquema",
        p_pt: "O diagrama se lê seguindo o circuito da alimentação (+) até a massa (−), passando pelo fusível, relé, consumidor e interruptor. As cores e números do fio guiam de conector em conector.",
      },
      {
        h_es: "Sensores y central",
        p_es: "Los tractores con electrónica tienen sensores (temperatura, presión, régimen, posición) que informan a la central. Un sensor o un conector sucio puede disparar fallas que parecen del motor o la transmisión.",
        h_pt: "Sensores e central",
        p_pt: "Os tratores com eletrônica têm sensores (temperatura, pressão, rotação, posição) que informam a central. Um sensor ou conector sujo pode disparar falhas que parecem do motor ou da transmissão.",
      },
      {
        h_es: "Códigos de falla (DTC)",
        p_es: "El tablero puede mostrar códigos de diagnóstico. Anotalos: indican el circuito afectado y acortan mucho la búsqueda, pero hay que confirmar con medición, no cambiar piezas a ciegas.",
        h_pt: "Códigos de falha (DTC)",
        p_pt: "O painel pode mostrar códigos de diagnóstico. Anote-os: indicam o circuito afetado e encurtam muito a busca, mas é preciso confirmar com medição, não trocar peças no escuro.",
      },
      {
        h_es: "La herramienta básica",
        p_es: "Con un multímetro y el esquema se resuelve gran parte: medir continuidad de masas, caída de tensión en cables y alimentación en los conectores. Trabajá siempre con la llave y la polaridad que indica el manual.",
        h_pt: "A ferramenta básica",
        p_pt: "Com um multímetro e o esquema se resolve boa parte: medir continuidade de massas, queda de tensão nos fios e alimentação nos conectores. Trabalhe sempre com a chave e a polaridade que o manual indica.",
      },
    ],
  },
  {
    slug: "actuadores-y-solenoides",
    categoria: "hidraulica",
    titulo_es: "Actuadores, solenoides y válvulas John Deere: cómo se diagnostican",
    titulo_pt: "Atuadores, solenoides e válvulas John Deere: como diagnosticar",
    resumen_es:
      "Qué son los actuadores y solenoides que mueven la hidráulica y la transmisión de tu John Deere, y cómo saber si falla el componente o su mando eléctrico.",
    resumen_pt:
      "O que são os atuadores e solenoides que movem a hidráulica e a transmissão do seu John Deere, e como saber se falha o componente ou o comando elétrico.",
    secciones: [
      {
        h_es: "Qué hacen",
        p_es: "Los actuadores convierten una orden (eléctrica o hidráulica) en movimiento: solenoides que abren válvulas, cilindros del levante, actuadores de los embragues de la transmisión y las válvulas de control remoto (SCV).",
        h_pt: "O que fazem",
        p_pt: "Os atuadores convertem uma ordem (elétrica ou hidráulica) em movimento: solenoides que abrem válvulas, cilindros do levante, atuadores das embreagens da transmissão e as válvulas de controle remoto (SCV).",
      },
      {
        h_es: "Solenoides",
        p_es: "Un solenoide es una bobina que, al recibir corriente, mueve un vástago y abre o cierra el paso de aceite. Se chequea midiendo su resistencia y confirmando que le llega tensión cuando se activa.",
        h_pt: "Solenoides",
        p_pt: "Um solenoide é uma bobina que, ao receber corrente, move uma haste e abre ou fecha a passagem de óleo. Verifica-se medindo a resistência dele e confirmando que chega tensão quando é acionado.",
      },
      {
        h_es: "Válvulas de control remoto (SCV)",
        p_es: "Las SCV mandan aceite a los implementos. Si un remoto no responde, puede ser el solenoide, la válvula trabada por suciedad o falta de caudal; conviene descartar primero lo eléctrico.",
        h_pt: "Válvulas de controle remoto (SCV)",
        p_pt: "As SCV mandam óleo aos implementos. Se um remoto não responde, pode ser o solenoide, a válvula travada por sujeira ou falta de vazão; convém descartar primeiro a parte elétrica.",
      },
      {
        h_es: "¿Falla el componente o el mando?",
        p_es: "La clave del diagnóstico es separar si el problema es el actuador (mecánico/hidráulico) o la señal que lo manda (eléctrica o de la central). Medí la orden antes de desarmar: muchas veces el actuador está sano y falta señal.",
        h_pt: "Falha o componente ou o comando?",
        p_pt: "A chave do diagnóstico é separar se o problema é o atuador (mecânico/hidráulico) ou o sinal que o comanda (elétrico ou da central). Meça a ordem antes de desmontar: muitas vezes o atuador está bom e falta sinal.",
      },
      {
        h_es: "Limpieza y aceite",
        p_es: "Muchos actuadores y válvulas fallan por aceite sucio o vencido. Mantené el Hy-Gard y sus filtros al día: es la causa evitable más común de válvulas trabadas y mandos lentos.",
        h_pt: "Limpeza e óleo",
        p_pt: "Muitos atuadores e válvulas falham por óleo sujo ou vencido. Mantenha o Hy-Gard e os filtros em dia: é a causa evitável mais comum de válvulas travadas e comandos lentos.",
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
  mantenimiento: [...MANTENIMIENTO, ...GUIAS_JD],
  piezas: piezasPadrao(),
  locais: TODOS_LOCAIS_JD,
};
