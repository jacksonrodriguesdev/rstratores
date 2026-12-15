// Guias técnicos (/guias/<slug> em espanhol, /pt/guias/<slug> em português): respondem dúvidas que o
// produtor pesquisa antes de comprar e levam para as peças. Conteúdo geral e prático: intervalos e
// especificações variam por modelo, então os textos sempre mandam conferir o manual da máquina.
export type TextoBi = { es: string; pt: string };
export type Guia = {
  slug: string;
  titulo: TextoBi;
  resumo: TextoBi;
  secoes: Array<{ titulo: TextoBi; paragrafos: TextoBi[] }>;
  links: Array<{ href: string; texto: TextoBi }>;
  perguntas: Array<{ p: TextoBi; r: TextoBi }>;
};

export const GUIAS: Guia[] = [
  {
    slug: "como-encontrar-el-codigo-de-un-repuesto",
    titulo: {
      es: "Cómo encontrar el código original de un repuesto de tractor",
      pt: "Como achar o código original de uma peça de trator",
    },
    resumo: {
      es: "Dónde está grabado el código de la pieza, cómo leerlo y qué hacer si está borrado, para pedir el repuesto correcto sin equivocarte.",
      pt: "Onde fica gravado o código da peça, como ler e o que fazer se estiver apagado, para pedir a peça certa sem erro.",
    },
    secoes: [
      {
        titulo: { es: "Dónde buscar el código", pt: "Onde procurar o código" },
        paragrafos: [
          {
            es: "La mayoría de las piezas tiene el número del fabricante grabado o estampado: en el borde de rodamientos y retenes, en la etiqueta o el cuerpo de los filtros, en la carcasa de bombas y en una chapa en motores de arranque y alternadores. Limpiá bien la pieza antes de leerlo.",
            pt: "A maioria das peças tem o número do fabricante gravado ou estampado: na borda de rolamentos e retentores, na etiqueta ou no corpo dos filtros, na carcaça das bombas e numa plaqueta nos motores de partida e alternadores. Limpe bem a peça antes de ler.",
          },
          {
            es: "Los códigos originales suelen tener un formato propio de cada marca: Massey Ferguson usa números terminados en M1, M91 o M92; John Deere usa letras al inicio (AL, AH, AR, RE); New Holland y Case usan números largos de 8 a 9 dígitos.",
            pt: "Os códigos originais costumam ter um formato próprio de cada marca: a Massey Ferguson usa números terminados em M1, M91 ou M92; a John Deere usa letras no início (AL, AH, AR, RE); New Holland e Case usam números longos, de 8 a 9 dígitos.",
          },
        ],
      },
      {
        titulo: {
          es: "Si el código está borrado",
          pt: "Se o código estiver apagado",
        },
        paragrafos: [
          {
            es: "Anotá la marca, el modelo y el número de serie del tractor (está en la chapa de identificación, normalmente en el chasis o cerca del asiento), sacá fotos de la pieza desde varios ángulos con una regla al lado y medí diámetros, largos y cantidad de dientes o agujeros. Con eso es posible identificar la pieza en el catálogo del fabricante.",
            pt: "Anote a marca, o modelo e o número de série do trator (fica na plaqueta de identificação, normalmente no chassi ou perto do banco), tire fotos da peça de vários ângulos com uma régua ao lado e meça diâmetros, comprimentos e número de dentes ou furos. Com isso dá para identificar a peça no catálogo do fabricante.",
          },
        ],
      },
      {
        titulo: { es: "Cómo buscarlo en la tienda", pt: "Como buscar na loja" },
        paragrafos: [
          {
            es: "Escribí el código en el buscador tal como aparece, con o sin guiones: la búsqueda encuentra el original y los equivalentes de otras marcas. Si no aparece, mandanos el código o las fotos por WhatsApp.",
            pt: "Digite o código na busca do jeito que aparece, com ou sem traços: a busca encontra o original e os equivalentes de outras marcas. Se não aparecer, mande o código ou as fotos pelo WhatsApp.",
          },
        ],
      },
    ],
    links: [
      { href: "/loja", texto: { es: "Buscar por código", pt: "Buscar por código" } },
      {
        href: "/repuestos/massey-ferguson",
        texto: { es: "Repuestos Massey Ferguson", pt: "Peças Massey Ferguson" },
      },
      {
        href: "/repuestos/john-deere",
        texto: { es: "Repuestos John Deere", pt: "Peças John Deere" },
      },
    ],
    perguntas: [
      {
        p: {
          es: "¿Sirve un repuesto con otro código para mi tractor?",
          pt: "Uma peça com outro código serve no meu trator?",
        },
        r: {
          es: "Puede servir si es un equivalente (misma medida y función, de otra marca). En cada repuesto mostramos los códigos equivalentes; ante la duda, consultanos por WhatsApp antes de comprar.",
          pt: "Pode servir se for um equivalente (mesma medida e função, de outra marca). Em cada peça mostramos os códigos equivalentes; na dúvida, fale conosco pelo WhatsApp antes de comprar.",
        },
      },
    ],
  },
  {
    slug: "cada-cuanto-cambiar-los-filtros-del-tractor",
    titulo: {
      es: "Cada cuánto cambiar los filtros del tractor",
      pt: "De quanto em quanto tempo trocar os filtros do trator",
    },
    resumo: {
      es: "Aceite, combustible, aire e hidráulico: para qué sirve cada filtro, señales de que hay que cambiarlo y cómo armar el kit para el service.",
      pt: "Óleo, combustível, ar e hidráulico: para que serve cada filtro, sinais de que precisa trocar e como montar o kit para a revisão.",
    },
    secoes: [
      {
        titulo: { es: "Qué dice el manual", pt: "O que diz o manual" },
        paragrafos: [
          {
            es: "El intervalo de cambio lo define el fabricante y varía según el modelo y el uso. Muchos manuales indican cambiar el filtro de aceite junto con el aceite del motor y los filtros de combustible e hidráulico a intervalos más largos; en tierra seca y con mucho polvo, el filtro de aire se revisa más seguido. Siempre confirmá en el manual de tu tractor.",
            pt: "O intervalo de troca é definido pelo fabricante e varia conforme o modelo e o uso. Muitos manuais pedem trocar o filtro de óleo junto com o óleo do motor e os filtros de combustível e hidráulico em intervalos mais longos; em terra seca e com muita poeira, o filtro de ar é revisado com mais frequência. Sempre confira no manual do seu trator.",
          },
        ],
      },
      {
        titulo: { es: "Señales de filtro saturado", pt: "Sinais de filtro saturado" },
        paragrafos: [
          {
            es: "Pérdida de potencia, humo negro, el motor que tarda en arrancar o se apaga (combustible), el levante o la dirección más lentos (hidráulico) y el testigo de restricción del filtro de aire encendido son señales de que el filtro necesita cambio.",
            pt: "Perda de potência, fumaça preta, o motor que demora para pegar ou apaga (combustível), o levante ou a direção mais lentos (hidráulico) e a luz de restrição do filtro de ar acesa são sinais de que o filtro precisa ser trocado.",
          },
        ],
      },
      {
        titulo: { es: "Cómo armar el kit del service", pt: "Como montar o kit da revisão" },
        paragrafos: [
          {
            es: "Con la marca, el modelo y el número de serie del tractor se arma el kit completo: filtro de aceite, de combustible (y sedimentador), de aire primario y de seguridad, e hidráulico. Pedirlo junto ahorra viajes y envíos.",
            pt: "Com a marca, o modelo e o número de série do trator dá para montar o kit completo: filtro de óleo, de combustível (e sedimentador), de ar primário e de segurança, e hidráulico. Pedir junto economiza viagens e frete.",
          },
        ],
      },
    ],
    links: [
      {
        href: "/repuestos/filtros",
        texto: { es: "Filtros para tractores", pt: "Filtros para trator" },
      },
      {
        href: "/repuestos/valtra/filtros",
        texto: { es: "Filtros Valtra", pt: "Filtros Valtra" },
      },
      {
        href: "/repuestos/massey-ferguson/filtros",
        texto: { es: "Filtros Massey Ferguson", pt: "Filtros Massey Ferguson" },
      },
    ],
    perguntas: [
      {
        p: {
          es: "¿Puedo usar un filtro de otra marca en lugar del original?",
          pt: "Posso usar um filtro de outra marca no lugar do original?",
        },
        r: {
          es: "Sí, si es el equivalente correcto (misma rosca, medidas y especificación). En cada filtro indicamos el código original al que equivale.",
          pt: "Sim, se for o equivalente correto (mesma rosca, medidas e especificação). Em cada filtro indicamos o código original a que ele equivale.",
        },
      },
    ],
  },
  {
    slug: "valtra-o-valmet",
    titulo: {
      es: "Valtra o Valmet: ¿son la misma marca y usan los mismos repuestos?",
      pt: "Valtra ou Valmet: é a mesma marca e usam as mesmas peças?",
    },
    resumo: {
      es: "Por qué en el campo todavía se dice Valmet, qué cambió con el nombre Valtra y cómo encontrar los repuestos correctos.",
      pt: "Por que no campo ainda se fala Valmet, o que mudou com o nome Valtra e como achar as peças certas.",
    },
    secoes: [
      {
        titulo: { es: "La misma marca, otro nombre", pt: "A mesma marca, outro nome" },
        paragrafos: [
          {
            es: "Valtra es el nombre que adoptó la marca Valmet en la década de 1990. Por eso muchos tractores más viejos tienen el logo Valmet y los más nuevos el de Valtra, y en el campo los dos nombres se usan para lo mismo.",
            pt: "Valtra é o nome que a marca Valmet adotou nos anos 1990. Por isso muitos tratores mais antigos têm o logo Valmet e os mais novos o da Valtra, e no campo os dois nomes são usados para a mesma coisa.",
          },
        ],
      },
      {
        titulo: { es: "Los repuestos", pt: "As peças" },
        paragrafos: [
          {
            es: "Muchos repuestos son comunes entre modelos Valmet y Valtra de la misma línea, pero no todos: lo seguro es buscar por el código original de la pieza. En la tienda podés escribir «Valmet» o «Valtra» y aparecen los mismos repuestos.",
            pt: "Muitas peças são comuns entre modelos Valmet e Valtra da mesma linha, mas nem todas: o seguro é buscar pelo código original da peça. Na loja você pode digitar «Valmet» ou «Valtra» que aparecem as mesmas peças.",
          },
        ],
      },
    ],
    links: [
      {
        href: "/repuestos/valtra",
        texto: { es: "Repuestos Valtra / Valmet", pt: "Peças Valtra / Valmet" },
      },
      { href: "/repuestos/valtra/filtros", texto: { es: "Filtros Valtra", pt: "Filtros Valtra" } },
    ],
    perguntas: [
      {
        p: {
          es: "¿Un repuesto Valmet sirve en un Valtra?",
          pt: "Uma peça Valmet serve num Valtra?",
        },
        r: {
          es: "Muchas veces sí, cuando el código original es el mismo. Confirmá con el código de la pieza o mandanos el modelo y el número de serie por WhatsApp.",
          pt: "Muitas vezes sim, quando o código original é o mesmo. Confirme pelo código da peça ou mande o modelo e o número de série pelo WhatsApp.",
        },
      },
    ],
  },
  {
    slug: "revision-de-la-cosechadora-antes-de-la-zafra",
    titulo: {
      es: "Revisión de la cosechadora antes de la zafra: qué mirar",
      pt: "Revisão da colheitadeira antes da safra: o que olhar",
    },
    resumo: {
      es: "Las piezas que más paran la cosechadora en plena cosecha y cómo revisarlas con tiempo para no perder días.",
      pt: "As peças que mais param a colheitadeira no meio da colheita e como revisar com antecedência para não perder dias.",
    },
    secoes: [
      {
        titulo: { es: "Plataforma y alimentación", pt: "Plataforma e alimentação" },
        paragrafos: [
          {
            es: "Revisá cuchillas y guardas de la barra de corte, el sinfín de la plataforma, el embocador y sus cadenas, y el estado de las correas. Una cuchilla gastada o una cadena estirada bajan el rendimiento y terminan en rotura.",
            pt: "Revise facas e dedos da barra de corte, o caracol da plataforma, o canal alimentador e suas correntes, e o estado das correias. Uma faca gasta ou uma corrente esticada derrubam o rendimento e acabam em quebra.",
          },
        ],
      },
      {
        titulo: { es: "Trilla, limpieza y rodamientos", pt: "Trilha, limpeza e rolamentos" },
        paragrafos: [
          {
            es: "Mirá el cilindro y el cóncavo, las zarandas y el ventilador, y escuchá los rodamientos con la máquina en marcha: ruido o calor son señal de cambio. Tener a mano rodamientos, correas y retenes de repuesto evita días parados.",
            pt: "Olhe o cilindro e o côncavo, as peneiras e o ventilador, e escute os rolamentos com a máquina ligada: barulho ou calor são sinal de troca. Ter à mão rolamentos, correias e retentores de reposição evita dias parados.",
          },
        ],
      },
      {
        titulo: { es: "Motor e hidráulica", pt: "Motor e hidráulico" },
        paragrafos: [
          {
            es: "Cambiá filtros y aceite según el manual, limpiá el radiador y revisá mangueras y conexiones hidráulicas. En plena cosecha el polvo satura el filtro de aire más rápido.",
            pt: "Troque filtros e óleo conforme o manual, limpe o radiador e revise mangueiras e conexões hidráulicas. No meio da colheita a poeira satura o filtro de ar mais rápido.",
          },
        ],
      },
    ],
    links: [
      {
        href: "/repuestos/cosechadoras",
        texto: { es: "Repuestos para cosechadoras", pt: "Peças para colheitadeira" },
      },
      {
        href: "/repuestos/rodamientos-y-cojinetes",
        texto: { es: "Rodamientos", pt: "Rolamentos" },
      },
      { href: "/repuestos/filtros", texto: { es: "Filtros", pt: "Filtros" } },
    ],
    perguntas: [
      {
        p: {
          es: "¿Con cuánta anticipación conviene pedir los repuestos?",
          pt: "Com quanta antecedência vale pedir as peças?",
        },
        r: {
          es: "Lo ideal es revisar la máquina y pedir los repuestos algunas semanas antes de la zafra, para tener tiempo de envío y de cambiar lo que falte.",
          pt: "O ideal é revisar a máquina e pedir as peças algumas semanas antes da safra, para ter tempo de envio e de trocar o que faltar.",
        },
      },
    ],
  },
  {
    slug: "mantenimiento-de-caja-y-transmision",
    titulo: {
      es: "Mantenimiento de la caja y la transmisión del tractor",
      pt: "Manutenção do câmbio e da transmissão do trator",
    },
    resumo: {
      es: "Cuándo cambiar el aceite y el filtro de la transmisión, la diferencia entre el aceite de caja y el hidráulico compartido, y las señales de desgaste en el embrague y los sincronizados.",
      pt: "Quando trocar o óleo e o filtro da transmissão, a diferença entre o óleo de câmbio e o hidráulico compartilhado, e os sinais de desgaste na embreagem e nos sincronizadores.",
    },
    secoes: [
      {
        titulo: {
          es: "Aceite de caja o hidráulico compartido",
          pt: "Óleo de câmbio ou hidráulico compartilhado",
        },
        paragrafos: [
          {
            es: "En muchos tractores el mismo aceite lubrica la caja, el diferencial, el levante hidráulico y los frenos en baño de aceite: es el aceite UTTO (hidráulico-transmisión). En otros, la caja usa un aceite de engranajes separado del circuito hidráulico. Antes de rellenar o cambiar, confirmá en el manual qué tipo y qué especificación lleva tu modelo.",
            pt: "Em muitos tratores o mesmo óleo lubrifica o câmbio, o diferencial, o levante hidráulico e os freios em banho de óleo: é o óleo UTTO (hidráulico-transmissão). Em outros, o câmbio usa um óleo de engrenagens separado do circuito hidráulico. Antes de completar ou trocar, confira no manual qual tipo e qual especificação o seu modelo pede.",
          },
          {
            es: "Nunca uses aceite de motor en la transmisión ni al revés: tienen aditivos distintos. Si el tractor tiene freno o toma de fuerza en baño de aceite, el aceite equivocado puede hacer que patinen o hagan ruido.",
            pt: "Nunca use óleo de motor na transmissão nem o contrário: têm aditivos diferentes. Se o trator tem freio ou tomada de potência em banho de óleo, o óleo errado pode fazer eles patinarem ou fazerem barulho.",
          },
        ],
      },
      {
        titulo: {
          es: "Cuándo cambiar el aceite y el filtro",
          pt: "Quando trocar o óleo e o filtro",
        },
        paragrafos: [
          {
            es: "El intervalo depende del modelo y del uso, y lo fija el fabricante; muchos manuales indican cambiar el aceite de la transmisión con menos frecuencia que el del motor, junto con su filtro cuando el sistema lo tiene. Cambialo también si el aceite sale oscuro, lechoso (señal de agua) o con olor a quemado. Al cambiarlo, limpiá el tapón magnético: muchas limaduras finas son normales, pero virutas o trozos metálicos indican desgaste interno.",
            pt: "O intervalo depende do modelo e do uso, e é definido pelo fabricante; muitos manuais pedem trocar o óleo da transmissão com menos frequência que o do motor, junto com o filtro quando o sistema tem. Troque também se o óleo sair escuro, leitoso (sinal de água) ou com cheiro de queimado. Na troca, limpe o bujão magnético: muita limalha fina é normal, mas cavacos ou pedaços de metal indicam desgaste interno.",
          },
        ],
      },
      {
        titulo: {
          es: "Señales de desgaste en el embrague y los sincronizados",
          pt: "Sinais de desgaste na embreagem e nos sincronizadores",
        },
        paragrafos: [
          {
            es: "El embrague avisa cuando patina (el motor sube de vueltas pero el tractor no acelera igual), cuesta hacer los cambios, aparece olor a quemado en trabajo pesado o el pedal queda duro o esponjoso. En las cajas sincronizadas, un cambio que raspa al entrar, sobre todo en frío, suele indicar sincronizados gastados o aceite inadecuado. Revisar el embrague y su kit a tiempo evita quedar parado y daños mayores en la caja.",
            pt: "A embreagem avisa quando patina (o motor sobe de giro mas o trator não acelera igual), fica difícil engatar as marchas, aparece cheiro de queimado em trabalho pesado ou o pedal fica duro ou mole. Nos câmbios sincronizados, uma marcha que arranha ao entrar, principalmente a frio, costuma indicar sincronizadores gastos ou óleo inadequado. Revisar a embreagem e o kit a tempo evita ficar parado e danos maiores no câmbio.",
          },
        ],
      },
    ],
    links: [
      {
        href: "/repuestos/engranajes-y-transmision",
        texto: { es: "Engranajes y transmisión", pt: "Engrenagens e transmissão" },
      },
      {
        href: "/repuestos/embragues",
        texto: { es: "Kits de embrague", pt: "Kits de embreagem" },
      },
      {
        href: "/repuestos/frenos-y-embragues",
        texto: { es: "Frenos y embragues", pt: "Freios e embreagens" },
      },
      { href: "/repuestos/filtros", texto: { es: "Filtros", pt: "Filtros" } },
    ],
    perguntas: [
      {
        p: {
          es: "¿Puedo usar aceite hidráulico común en la transmisión?",
          pt: "Posso usar óleo hidráulico comum na transmissão?",
        },
        r: {
          es: "Solo si el manual de tu tractor indica un aceite UTTO (hidráulico-transmisión) y esa es la especificación. Si la caja pide un aceite de engranajes separado, el hidráulico no sirve. Ante la duda, consultanos el modelo por WhatsApp.",
          pt: "Só se o manual do seu trator indicar um óleo UTTO (hidráulico-transmissão) e essa for a especificação. Se o câmbio pede um óleo de engrenagens separado, o hidráulico não serve. Na dúvida, mande o modelo pelo WhatsApp.",
        },
      },
      {
        p: {
          es: "El embrague patina, ¿tengo que cambiar toda la caja?",
          pt: "A embreagem patina, preciso trocar o câmbio todo?",
        },
        r: {
          es: "No. El patinado casi siempre se resuelve con el kit de embrague (disco, plato y rodamiento). Cambiar la caja completa es raro; primero conviene diagnosticar el embrague.",
          pt: "Não. O patinamento quase sempre se resolve com o kit de embreagem (disco, platô e rolamento). Trocar o câmbio inteiro é raro; primeiro vale diagnosticar a embreagem.",
        },
      },
    ],
  },
  {
    slug: "mantenimiento-de-motores-diesel",
    titulo: {
      es: "Mantenimiento de motores diésel agrícolas (MWM, Perkins, John Deere, Cummins)",
      pt: "Manutenção de motores diesel agrícolas (MWM, Perkins, John Deere, Cummins)",
    },
    resumo: {
      es: "Cómo purgar el aire del sistema de combustible, cuidados con la inyección diésel y cómo prevenir el sobrecalentamiento revisando el sistema de refrigeración.",
      pt: "Como fazer a sangria do ar do sistema de combustível, cuidados com a injeção diesel e como prevenir o superaquecimento revisando o sistema de arrefecimento.",
    },
    secoes: [
      {
        titulo: {
          es: "Purga del aire (sangrado) del combustible",
          pt: "Sangria do ar do sistema de combustível",
        },
        paragrafos: [
          {
            es: "Cuando el tractor se queda sin gasoil, se cambian filtros o se abre el circuito, entra aire y el motor no arranca o se apaga. En los sistemas mecánicos se purga aflojando los tornillos de sangrado en orden —primero el filtro, después la bomba de inyección— y accionando la bomba cebadora manual hasta que salga gasoil sin burbujas; luego se aprieta cada tornillo con el combustible fluyendo. Llená el filtro nuevo con gasoil limpio antes de montarlo para purgar menos.",
            pt: "Quando o trator fica sem diesel, se trocam filtros ou se abre o circuito, entra ar e o motor não pega ou morre. Nos sistemas mecânicos a sangria é feita afrouxando os parafusos de sangria em ordem —primeiro o filtro, depois a bomba injetora— e acionando a bomba de escorva (cevadora) manual até sair diesel sem bolhas; depois aperta cada parafuso com o combustível escorrendo. Encha o filtro novo com diesel limpo antes de montar para sangrar menos.",
          },
          {
            es: "En los motores con inyección electrónica (common rail), muchos purgan solos con la bomba eléctrica al dar contacto. Nunca aflojes cañerías de alta presión para sangrar: la presión es peligrosa. Si no estás seguro del sistema que tiene tu motor, confirmá en el manual.",
            pt: "Nos motores com injeção eletrônica (common rail), muitos sangram sozinhos pela bomba elétrica ao dar contato. Nunca afrouxe tubulações de alta pressão para sangrar: a pressão é perigosa. Se você não tem certeza do sistema do seu motor, confira no manual.",
          },
        ],
      },
      {
        titulo: { es: "Cuidados con la inyección diésel", pt: "Cuidados com a injeção diesel" },
        paragrafos: [
          {
            es: "La inyección es la parte más sensible y cara del motor diésel, y su peor enemigo es el agua y la suciedad en el gasoil. Vaciá el separador de agua seguido, usá filtros de buena calidad y cambialos en el intervalo, comprá gasoil limpio y dejá decantar el tanque. Humo negro, tironeos, pérdida de potencia o un inyector que golpea son señales para revisar inyectores y bomba en un taller especializado; no conviene abrirlos en el campo.",
            pt: "A injeção é a parte mais sensível e cara do motor diesel, e o pior inimigo é a água e a sujeira no diesel. Drene o separador de água com frequência, use filtros de boa qualidade e troque no intervalo, compre diesel limpo e deixe o tanque decantar. Fumaça preta, trancos, perda de potência ou um bico que bate são sinais para revisar bicos e bomba numa oficina especializada; não vale abrir no campo.",
          },
        ],
      },
      {
        titulo: {
          es: "Prevenir el sobrecalentamiento (refrigeración)",
          pt: "Prevenir o superaquecimento (arrefecimento)",
        },
        paragrafos: [
          {
            es: "El sobrecalentamiento arruina juntas de tapa y hasta el motor. Mantené limpio el radiador y la rejilla (en cosecha el polvo y la paja los tapan rápido), revisá el nivel y el estado del refrigerante, la correa y la tapa del radiador, y cambiá la bomba de agua o el termostato ante los primeros síntomas. Usá refrigerante con la mezcla correcta de agua y anticongelante/anticorrosivo, no solo agua: protege contra la corrosión interna.",
            pt: "O superaquecimento estraga juntas de cabeçote e até o motor. Mantenha o radiador e a telinha limpos (na colheita a poeira e a palha entopem rápido), revise o nível e o estado do líquido de arrefecimento, a correia e a tampa do radiador, e troque a bomba d'água ou a válvula termostática aos primeiros sintomas. Use líquido de arrefecimento com a mistura certa de água e aditivo, não só água: protege contra a corrosão interna.",
          },
        ],
      },
    ],
    links: [
      {
        href: "/repuestos/filtros",
        texto: { es: "Filtros de combustible y aceite", pt: "Filtros de combustível e óleo" },
      },
      {
        href: "/repuestos/bombas-inyectoras",
        texto: { es: "Bombas inyectoras", pt: "Bombas injetoras" },
      },
      { href: "/repuestos/radiadores", texto: { es: "Radiadores", pt: "Radiadores" } },
      {
        href: "/repuestos/bombas-de-agua",
        texto: { es: "Bombas de agua", pt: "Bombas d'água" },
      },
    ],
    perguntas: [
      {
        p: {
          es: "El tractor no arranca después de cambiar el filtro de gasoil, ¿qué pasa?",
          pt: "O trator não pega depois de trocar o filtro de diesel, o que é?",
        },
        r: {
          es: "Lo más común es aire en el sistema: hay que purgarlo (sangrarlo). Llenar el filtro nuevo con gasoil limpio antes de montarlo ayuda a evitarlo.",
          pt: "O mais comum é ar no sistema: precisa fazer a sangria. Encher o filtro novo com diesel limpo antes de montar ajuda a evitar isso.",
        },
      },
      {
        p: {
          es: "¿Puedo usar solo agua en el radiador?",
          pt: "Posso usar só água no radiador?",
        },
        r: {
          es: "No es lo ideal. El refrigerante con anticongelante/anticorrosivo protege el motor contra la corrosión y sube el punto de ebullición; solo agua favorece óxido y sarro. Usá la mezcla que indica el manual.",
          pt: "Não é o ideal. O líquido de arrefecimento com aditivo protege o motor contra a corrosão e eleva o ponto de ebulição; só água favorece ferrugem e crosta. Use a mistura que o manual indica.",
        },
      },
    ],
  },
];

export const guiaPorSlug = (s: string) => GUIAS.find((g) => g.slug === s) ?? null;
