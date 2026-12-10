// Catálogo de templates de banner (port do BannerTemplatesSeeder do Avenida).
// Fonte da verdade do schema de campos. Rodar scripts/seed-banner-templates.cjs grava
// isto em banner_templates. Ver docs/CMS_BANNERS.md.
//
// Labels em pt (o admin é em pt). Campos de texto exibidos ao público levam `bilingue: true`
// → o formulário mostra dois campos (es / pt) e guarda `${key}` (es) e `${key}_pt` (pt).
// Portados até agora: hero_banner_responsive, grid_banners, double_side_banner,
// three_vertical_banners, features_strip, newsletter_banner, video_banner,
// circular_categories_banner, mosaic_categories_banner, partners_carousel_banner.
import type { Campo, TemplateConfig } from "./tipos";

export type TemplateSeed = { name: string; key: string; config: TemplateConfig };

// Ajudante p/ os banners "lado": N colunas de imagem + título (bilíngue) + link.
const camposLado = (n: number, titulo: string): Campo[] => [
  { key: `b${n}_image`, type: "image", label: "Imagem", default: "https://placehold.co/800x600" },
  { key: `b${n}_title`, type: "text", label: "Título", bilingue: true, default: titulo },
  { key: `b${n}_link`, type: "url", label: "Link", default: "" },
];
// Ajudante p/ trio imagem + título (bilíngue) + link com prefixo de chave (ex.: "main", "sec1").
const camposCard = (p: string, rotulo = "Imagem"): Campo[] => [
  { key: `${p}_image`, type: "image", label: rotulo, default: "" },
  { key: `${p}_title`, type: "text", label: "Título", bilingue: true, default: "" },
  { key: `${p}_link`, type: "url", label: "Link", default: "" },
];
// Ajudante p/ a seleção de produtos (compartilhado pelos banners de produtos).
const camposSelecaoProduto: Campo[] = [
  {
    key: "fonte",
    type: "select",
    label: "Fonte dos produtos",
    default: "ofertas",
    options: [
      ["ofertas", "Ofertas (em promoção)"],
      ["novidades", "Novidades (mais recentes)"],
      ["categoria", "Por categoria"],
      ["marca", "Por marca"],
      ["manual", "Manual (lista de SKUs)"],
    ],
  },
  { key: "categoria", type: "text", label: "Categoria (quando fonte = Categoria)", default: "" },
  { key: "marca", type: "text", label: "Marca (quando fonte = Marca)", default: "" },
  {
    key: "skus_texto",
    type: "textarea",
    label: "SKUs (quando fonte = Manual — um por linha ou vírgula)",
    default: "",
  },
  { key: "limit", type: "number", label: "Quantidade (máx. 24)", default: 12 },
];

// Ajudante p/ um hotspot da imagem comprável.
const camposHotspot = (n: number): Campo[] => [
  { key: `h${n}_x`, type: "number", label: "Posição horizontal (%)", default: 50 },
  { key: `h${n}_y`, type: "number", label: "Posição vertical (%)", default: 50 },
  { key: `h${n}_image`, type: "image", label: "Imagem do produto", default: "" },
  { key: `h${n}_title`, type: "text", label: "Nome do produto", bilingue: true, default: "" },
  { key: `h${n}_price`, type: "text", label: "Preço (texto)", default: "" },
  { key: `h${n}_link`, type: "url", label: "Link do produto", default: "" },
];
const camposBeneficio = (n: number): Campo[] => [
  { key: `item${n}_icon`, type: "image", label: "Ícone", default: "" },
  { key: `item${n}_title`, type: "text", label: "Título", bilingue: true, default: "" },
  { key: `item${n}_subtitle`, type: "text", label: "Subtítulo", bilingue: true, default: "" },
];

export const CATALOGO: TemplateSeed[] = [
  {
    name: "Hero Banner Responsivo",
    key: "hero_banner_responsive",
    config: {
      category: "Heros e Destaques",
      description:
        "Banner grande principal (topo do site). Imagens separadas para Desktop e Mobile.",
      groups: {
        imagens: {
          label: "Imagens",
          description: "Carregue as imagens nas proporções corretas.",
          fields: [
            {
              key: "image_desktop",
              type: "image",
              label: "Imagem Desktop (ex: 1920x600)",
              default: "https://placehold.co/1920x600",
            },
            {
              key: "image_mobile",
              type: "image",
              label: "Imagem Mobile (ex: 800x1000)",
              default: "https://placehold.co/800x1000",
            },
          ],
        },
        textos: {
          label: "Textos e Links",
          description: "Textos opcionais sobrepostos na imagem (versão es e pt).",
          fields: [
            { key: "link_url", type: "url", label: "Link de destino", default: "" },
            {
              key: "title",
              type: "text",
              label: "Título principal",
              bilingue: true,
              default: "",
            },
            { key: "subtitle", type: "text", label: "Subtítulo", bilingue: true, default: "" },
            {
              key: "button_text",
              type: "text",
              label: "Texto do botão (vazio = esconde)",
              bilingue: true,
              default: "",
            },
            {
              key: "button_color",
              type: "palette",
              label: "Cor de fundo do botão",
              default: "#d97706",
            },
          ],
        },
      },
    },
  },
  {
    name: "Grid de Ofertas (4 banners)",
    key: "grid_banners",
    config: {
      category: "Grids e Mosaicos",
      description: "Um mosaico de até 4 banners com imagem, link e título opcional.",
      groups: {
        configuracao: {
          label: "Configurações gerais",
          fields: [
            {
              key: "columns_desktop",
              type: "number",
              label: "Colunas no desktop (1 a 4)",
              default: 4,
            },
          ],
        },
        ...Object.fromEntries(
          [1, 2, 3, 4].map((n) => [
            `card${n}`,
            {
              label: `Banner ${n}`,
              fields: [
                {
                  key: `card${n}_image`,
                  type: "image" as const,
                  label: "Imagem",
                  default: "https://placehold.co/400x400",
                },
                { key: `card${n}_link`, type: "url" as const, label: "Link", default: "" },
                {
                  key: `card${n}_title`,
                  type: "text" as const,
                  label: "Título (opcional)",
                  bilingue: true,
                  default: "",
                },
              ],
            },
          ]),
        ),
      },
    },
  },
  {
    name: "Banner Duplo (2 × 50%)",
    key: "double_side_banner",
    config: {
      category: "Banners Tradicionais",
      description: "Dois banners de 50% de largura, lado a lado.",
      groups: {
        banner1: { label: "Banner esquerda", fields: camposLado(1, "") },
        banner2: { label: "Banner direita", fields: camposLado(2, "") },
      },
    },
  },
  {
    name: "Três Destaques Verticais",
    key: "three_vertical_banners",
    config: {
      category: "Banners Tradicionais",
      description: "Três banners retrato lado a lado.",
      groups: {
        banner1: { label: "Banner 1", fields: camposLado(1, "") },
        banner2: { label: "Banner 2", fields: camposLado(2, "") },
        banner3: { label: "Banner 3", fields: camposLado(3, "") },
      },
    },
  },
  {
    name: "Barra de Benefícios",
    key: "features_strip",
    config: {
      category: "Heros e Destaques",
      description: "Faixa horizontal com até 4 benefícios da loja.",
      groups: {
        aparencia: {
          label: "Aparência",
          fields: [
            { key: "background_color", type: "palette", label: "Cor de fundo", default: "#f8f9fa" },
            { key: "text_color", type: "palette", label: "Cor do texto", default: "#333333" },
          ],
        },
        item1: { label: "Benefício 1", fields: camposBeneficio(1) },
        item2: { label: "Benefício 2", fields: camposBeneficio(2) },
        item3: { label: "Benefício 3", fields: camposBeneficio(3) },
        item4: { label: "Benefício 4", fields: camposBeneficio(4) },
      },
    },
  },
  {
    name: "Faixa de Newsletter",
    key: "newsletter_banner",
    config: {
      category: "Popups e Engajamento",
      description: "Faixa de engajamento com fundo, título, subtítulo e botão.",
      groups: {
        configuracao: {
          label: "Configurações",
          fields: [
            { key: "bg_image", type: "image", label: "Imagem de fundo (opcional)", default: "" },
            {
              key: "bg_color",
              type: "palette",
              label: "Cor de fundo (se não houver imagem)",
              default: "#1e40af",
            },
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "subtitle", type: "text", label: "Subtítulo", bilingue: true, default: "" },
            {
              key: "button_text",
              type: "text",
              label: "Texto do botão",
              bilingue: true,
              default: "",
            },
            { key: "button_link", type: "url", label: "Link do botão", default: "" },
          ],
        },
      },
    },
  },
  {
    name: "Banner de Vídeo (YouTube)",
    key: "video_banner",
    config: {
      category: "Heros e Destaques",
      description: "Tela dividida: vídeo do YouTube (autoplay mudo) + identidade lateral.",
      groups: {
        midia: {
          label: "Mídia principal",
          fields: [
            {
              key: "youtube_url",
              type: "url",
              label: "Link do vídeo (YouTube)",
              default: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            },
            {
              key: "background_image",
              type: "image",
              label: "Imagem de fundo lateral",
              default: "https://placehold.co/1000x800",
            },
          ],
        },
        dimensoes: {
          label: "Dimensões",
          fields: [
            { key: "banner_width", type: "number", label: "Largura máxima (%)", default: 100 },
            { key: "banner_height", type: "number", label: "Altura (px)", default: 400 },
          ],
        },
        identidade: {
          label: "Textos e identidade",
          fields: [
            { key: "logo_image", type: "image", label: "Logo da marca", default: "" },
            { key: "title", type: "text", label: "Título principal", bilingue: true, default: "" },
            { key: "title_color", type: "palette", label: "Cor do título", default: "#ffffff" },
          ],
        },
        badge: {
          label: "Tag/etiqueta (opcional)",
          fields: [
            { key: "badge_text", type: "text", label: "Texto da tag", bilingue: true, default: "" },
            {
              key: "badge_bg_color",
              type: "palette",
              label: "Cor de fundo da tag",
              default: "#00b86b",
            },
            {
              key: "badge_text_color",
              type: "palette",
              label: "Cor do texto da tag",
              default: "#ffffff",
            },
          ],
        },
        botao: {
          label: "Botão (CTA)",
          fields: [
            {
              key: "button_text",
              type: "text",
              label: "Texto do botão",
              bilingue: true,
              default: "",
            },
            { key: "button_link", type: "url", label: "Link do botão", default: "" },
            {
              key: "button_bg_color",
              type: "palette",
              label: "Cor de fundo do botão",
              default: "#333333",
            },
            {
              key: "button_text_color",
              type: "palette",
              label: "Cor do texto do botão",
              default: "#ffffff",
            },
          ],
        },
      },
    },
  },
  {
    name: "Categorias Circulares (até 6)",
    key: "circular_categories_banner",
    config: {
      category: "Categorias e Marcas",
      description: "Atalhos circulares com imagem, título e link (até 6).",
      groups: {
        geral: {
          label: "Geral",
          fields: [{ key: "title", type: "text", label: "Título", bilingue: true, default: "" }],
        },
        ...Object.fromEntries(
          [1, 2, 3, 4, 5, 6].map((i) => [
            `c${i}`,
            { label: `Categoria ${i}`, fields: camposCard(`c${i}`) },
          ]),
        ),
      },
    },
  },
  {
    name: "Mosaico de Categorias",
    key: "mosaic_categories_banner",
    config: {
      category: "Categorias e Marcas",
      description: "Um banner principal grande + dois secundários ao lado.",
      groups: {
        principal: { label: "Banner principal", fields: camposCard("main", "Imagem principal") },
        sec1: { label: "Secundário 1", fields: camposCard("sec1") },
        sec2: { label: "Secundário 2", fields: camposCard("sec2") },
      },
    },
  },
  {
    name: "Carrossel de Marcas",
    key: "partners_carousel_banner",
    config: {
      category: "Categorias e Marcas",
      description: "Faixa de logos de marcas com rolagem horizontal.",
      groups: {
        geral: {
          label: "Geral",
          fields: [
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            {
              key: "marcas",
              type: "lista",
              label: "Marcas",
              max: 20,
              fields: [
                { key: "logo", type: "image", label: "Logo", default: "" },
                { key: "nome", type: "text", label: "Nome", default: "" },
                { key: "link", type: "url", label: "Link", default: "" },
              ],
            },
          ],
        },
      },
    },
  },
  {
    name: "Imagem Comprável (hotspots)",
    key: "shoppable_image_banner",
    config: {
      category: "Interativos e Premium",
      description: "Imagem grande com até 5 pontos clicáveis que revelam cards de produtos.",
      groups: {
        imagem: {
          label: "Imagem principal (fundo)",
          fields: [
            {
              key: "bg_image",
              type: "image",
              label: "Imagem de fundo (ex: 1920x800)",
              default: "https://placehold.co/1920x800",
            },
            { key: "banner_height", type: "number", label: "Altura (px)", default: 600 },
          ],
        },
        ...Object.fromEntries(
          [1, 2, 3, 4, 5].map((n) => [
            `hotspot${n}`,
            { label: `Ponto ${n}`, fields: camposHotspot(n) },
          ]),
        ),
      },
    },
  },
  {
    name: "Slider de Produtos",
    key: "product_slider_banner",
    config: {
      category: "Produtos e Marcas",
      description:
        "Carrossel de produtos do catálogo: ofertas, novidades, por categoria, por marca ou SKUs manuais.",
      groups: {
        exibicao: {
          label: "Exibição",
          fields: [
            { key: "title", type: "text", label: "Título do slider", bilingue: true, default: "" },
            { key: "background_color", type: "palette", label: "Cor de fundo", default: "#ffffff" },
            {
              key: "limit",
              type: "number",
              label: "Quantidade de produtos (máx. 24)",
              default: 12,
            },
          ],
        },
        selecao: {
          label: "De onde vêm os produtos",
          description:
            "Escolha a fonte. 'Categoria'/'Marca' usam o valor exato do catálogo; 'Manual' usa a lista de SKUs.",
          fields: [
            {
              key: "fonte",
              type: "select",
              label: "Fonte",
              default: "ofertas",
              options: [
                ["ofertas", "Ofertas (em promoção)"],
                ["novidades", "Novidades (mais recentes)"],
                ["categoria", "Por categoria"],
                ["marca", "Por marca"],
                ["manual", "Manual (lista de SKUs)"],
              ],
            },
            {
              key: "categoria",
              type: "text",
              label: "Categoria (quando fonte = Categoria)",
              default: "",
            },
            { key: "marca", type: "text", label: "Marca (quando fonte = Marca)", default: "" },
            {
              key: "skus_texto",
              type: "textarea",
              label: "SKUs (quando fonte = Manual — um por linha ou separados por vírgula)",
              default: "",
            },
          ],
        },
      },
    },
  },
  {
    name: "Flash Sale (contagem regressiva)",
    key: "flash_sale_banner",
    config: {
      category: "Produtos e Marcas",
      description: "Banner de impacto com contador regressivo + carrossel de ofertas do catálogo.",
      groups: {
        destaque: {
          label: "Destaque",
          fields: [
            { key: "bg_image", type: "image", label: "Imagem de fundo", default: "" },
            {
              key: "bg_color",
              type: "palette",
              label: "Cor de fundo (se não houver imagem)",
              default: "#ef4444",
            },
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "subtitle", type: "text", label: "Subtítulo", bilingue: true, default: "" },
            { key: "end_date", type: "datahora", label: "Termina em", default: "" },
            { key: "link_url", type: "url", label: "Link do banner", default: "" },
            { key: "limit", type: "number", label: "Quantos produtos no carrossel", default: 12 },
          ],
        },
      },
    },
  },
  {
    name: "Vitrine de Marca",
    key: "brand_showcase_banner",
    config: {
      category: "Produtos e Marcas",
      description: "Logo + título + botão da marca à esquerda e uma grade de produtos à direita.",
      groups: {
        marca: {
          label: "Marca",
          fields: [
            { key: "brand_logo", type: "image", label: "Logo da marca", default: "" },
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "title_color", type: "palette", label: "Cor do título", default: "#111827" },
            { key: "background_color", type: "palette", label: "Cor de fundo", default: "#ffffff" },
            {
              key: "brand_button_text",
              type: "text",
              label: "Texto do botão",
              bilingue: true,
              default: "",
            },
            { key: "brand_link", type: "url", label: "Link do botão", default: "" },
          ],
        },
        produtos: {
          label: "Produtos",
          fields: [
            {
              key: "marca",
              type: "text",
              label: "Marca do catálogo (de onde vêm as peças)",
              default: "",
            },
            { key: "limit", type: "number", label: "Quantos produtos", default: 3 },
          ],
        },
      },
    },
  },
  {
    name: "Carrossel Cinemático",
    key: "cinematic_carousel",
    config: {
      category: "Produtos e Marcas",
      description: "Fundo escuro, título em degradê e rolagem de produtos do catálogo.",
      groups: {
        exibicao: {
          label: "Exibição",
          fields: [
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "bgColor", type: "palette", label: "Cor de fundo", default: "#111827" },
          ],
        },
        selecao: { label: "De onde vêm os produtos", fields: camposSelecaoProduto },
      },
    },
  },
  {
    name: "Carrossel de Stories",
    key: "stories_carousel",
    config: {
      category: "Produtos e Marcas",
      description: "Cards retrato estilo stories, com imagem cheia, nome e preço.",
      groups: {
        exibicao: {
          label: "Exibição",
          fields: [
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "bgColor", type: "palette", label: "Cor de fundo", default: "#000000" },
          ],
        },
        selecao: { label: "De onde vêm os produtos", fields: camposSelecaoProduto },
      },
    },
  },
  {
    name: "Carrossel Expansivo",
    key: "expansive_hover_carousel",
    config: {
      category: "Produtos e Marcas",
      description: "Container claro com título e rolagem de produtos que destacam no hover.",
      groups: {
        exibicao: {
          label: "Exibição",
          fields: [
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "title_color", type: "palette", label: "Cor do título", default: "#1f2937" },
            { key: "background_color", type: "palette", label: "Cor de fundo", default: "#ffffff" },
          ],
        },
        selecao: { label: "De onde vêm os produtos", fields: camposSelecaoProduto },
      },
    },
  },
  {
    name: "Ofertas da Semana",
    key: "offers",
    config: {
      category: "Produtos e Marcas",
      description: "Um produto em destaque + grade de ofertas do catálogo.",
      groups: {
        exibicao: {
          label: "Exibição",
          fields: [
            {
              key: "destaque_titulo",
              type: "text",
              label: "Título do destaque",
              bilingue: true,
              default: "",
            },
            {
              key: "destaque_cor",
              type: "palette",
              label: "Cor do título do destaque",
              default: "#333333",
            },
            {
              key: "lista_titulo",
              type: "text",
              label: "Título da grade",
              bilingue: true,
              default: "",
            },
          ],
        },
        selecao: { label: "De onde vêm os produtos", fields: camposSelecaoProduto },
      },
    },
  },
  {
    name: "Imagem + Ícone/Texto (lado a lado)",
    key: "hero_left_icon_text_right",
    config: {
      category: "Conteúdo e Layout",
      description: "Imagem à esquerda e ícone + título + subtítulo + botão à direita.",
      groups: {
        bloco: {
          label: "Bloco",
          fields: [
            { key: "wrapper_bg", type: "palette", label: "Cor de fundo", default: "#7a7a7a" },
            { key: "image", type: "image", label: "Imagem (esquerda)", default: "" },
            { key: "icon", type: "image", label: "Ícone", default: "" },
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "subtitle", type: "textarea", label: "Subtítulo", bilingue: true, default: "" },
            { key: "text_color", type: "palette", label: "Cor do texto", default: "#ffffff" },
            { key: "cta_text", type: "text", label: "Texto do botão", bilingue: true, default: "" },
            { key: "cta_url", type: "url", label: "Link do botão", default: "" },
            { key: "cta_bg", type: "palette", label: "Cor do botão", default: "#111827" },
          ],
        },
      },
    },
  },
  {
    name: "Dois cards (texto + imagem)",
    key: "two_horizontal_cards_text_left_image_right",
    config: {
      category: "Conteúdo e Layout",
      description: "Dois cards lado a lado, cada um com texto à esquerda e imagem à direita.",
      groups: {
        card1: {
          label: "Card 1",
          fields: [
            { key: "card1_title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "card1_text", type: "textarea", label: "Texto", bilingue: true, default: "" },
            { key: "card1_image", type: "image", label: "Imagem", default: "" },
            { key: "card1_url", type: "url", label: "Link", default: "" },
            { key: "card1_bg", type: "palette", label: "Cor de fundo", default: "#f4f4f5" },
            { key: "card1_color", type: "palette", label: "Cor do texto", default: "#111827" },
          ],
        },
        card2: {
          label: "Card 2",
          fields: [
            { key: "card2_title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "card2_text", type: "textarea", label: "Texto", bilingue: true, default: "" },
            { key: "card2_image", type: "image", label: "Imagem", default: "" },
            { key: "card2_url", type: "url", label: "Link", default: "" },
            { key: "card2_bg", type: "palette", label: "Cor de fundo", default: "#f4f4f5" },
            { key: "card2_color", type: "palette", label: "Cor do texto", default: "#111827" },
          ],
        },
      },
    },
  },
  {
    name: "Duas imagens em destaque",
    key: "two_featured_images_icon_text_each_side",
    config: {
      category: "Conteúdo e Layout",
      description: "Título + duas imagens em destaque com título sobreposto e link.",
      groups: {
        geral: {
          label: "Geral",
          fields: [
            { key: "wrapper_bg", type: "palette", label: "Cor de fundo", default: "#ffffff" },
            { key: "heading", type: "text", label: "Título da seção", bilingue: true, default: "" },
            { key: "heading_color", type: "palette", label: "Cor do título", default: "#111827" },
          ],
        },
        card1: {
          label: "Imagem 1",
          fields: [
            { key: "card1_image", type: "image", label: "Imagem", default: "" },
            { key: "card1_title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "card1_url", type: "url", label: "Link", default: "" },
          ],
        },
        card2: {
          label: "Imagem 2",
          fields: [
            { key: "card2_image", type: "image", label: "Imagem", default: "" },
            { key: "card2_title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "card2_url", type: "url", label: "Link", default: "" },
          ],
        },
      },
    },
  },
  {
    name: "Cabeçalho em destaque + itens",
    key: "highlight_header_plus_icon_text_row_below",
    config: {
      category: "Conteúdo e Layout",
      description: "Cabeçalho (ícone + título + botão) e uma linha de até 3 itens ícone + texto.",
      groups: {
        cabecalho: {
          label: "Cabeçalho",
          fields: [
            { key: "header_bg", type: "palette", label: "Cor de fundo", default: "#7642a5" },
            { key: "header_color", type: "palette", label: "Cor do texto", default: "#ffffff" },
            { key: "header_icon", type: "image", label: "Ícone", default: "" },
            { key: "header_title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "cta_text", type: "text", label: "Texto do botão", bilingue: true, default: "" },
            { key: "cta_url", type: "url", label: "Link do botão", default: "" },
            { key: "cta_bg", type: "palette", label: "Cor do botão", default: "#111827" },
          ],
        },
        item1: {
          label: "Item 1",
          fields: [
            { key: "item1_icon", type: "image", label: "Ícone", default: "" },
            { key: "item1_title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "item1_text", type: "text", label: "Texto", bilingue: true, default: "" },
          ],
        },
        item2: {
          label: "Item 2",
          fields: [
            { key: "item2_icon", type: "image", label: "Ícone", default: "" },
            { key: "item2_title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "item2_text", type: "text", label: "Texto", bilingue: true, default: "" },
          ],
        },
        item3: {
          label: "Item 3",
          fields: [
            { key: "item3_icon", type: "image", label: "Ícone", default: "" },
            { key: "item3_title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "item3_text", type: "text", label: "Texto", bilingue: true, default: "" },
          ],
        },
      },
    },
  },
  {
    name: "Imagem principal + 4 miniaturas",
    key: "three_cards_main_image_four_thumbs",
    config: {
      category: "Conteúdo e Layout",
      description: "Uma imagem principal grande + quatro miniaturas ao lado, todas com link.",
      groups: {
        principal: {
          label: "Imagem principal",
          fields: [
            { key: "main_image", type: "image", label: "Imagem", default: "" },
            { key: "main_title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "main_url", type: "url", label: "Link", default: "" },
          ],
        },
        miniaturas: {
          label: "Miniaturas",
          fields: [
            { key: "thumb1_image", type: "image", label: "Miniatura 1 — imagem", default: "" },
            { key: "thumb1_url", type: "url", label: "Miniatura 1 — link", default: "" },
            { key: "thumb2_image", type: "image", label: "Miniatura 2 — imagem", default: "" },
            { key: "thumb2_url", type: "url", label: "Miniatura 2 — link", default: "" },
            { key: "thumb3_image", type: "image", label: "Miniatura 3 — imagem", default: "" },
            { key: "thumb3_url", type: "url", label: "Miniatura 3 — link", default: "" },
            { key: "thumb4_image", type: "image", label: "Miniatura 4 — imagem", default: "" },
            { key: "thumb4_url", type: "url", label: "Miniatura 4 — link", default: "" },
          ],
        },
      },
    },
  },
  {
    name: "Cards de Categorias",
    key: "category_cards_banner",
    config: {
      category: "Categorias",
      description: "Grade de categorias da linha agrícola (imagem + nome + contagem).",
      groups: {
        exibicao: {
          label: "Exibição",
          fields: [
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "title_color", type: "palette", label: "Cor do título", default: "#111827" },
            { key: "limit", type: "number", label: "Quantas categorias (máx. 48)", default: 8 },
          ],
        },
      },
    },
  },
  {
    name: "Hero de Categorias",
    key: "categories_hero_banner",
    config: {
      category: "Categorias",
      description: "Faixa com título e grandes mosaicos de categorias com nome sobreposto.",
      groups: {
        exibicao: {
          label: "Exibição",
          fields: [
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "subtitle", type: "text", label: "Subtítulo", bilingue: true, default: "" },
            { key: "bg_color", type: "palette", label: "Cor de fundo", default: "#f8fafc" },
            { key: "text_color", type: "palette", label: "Cor do texto", default: "#111827" },
            { key: "limit", type: "number", label: "Quantas categorias (máx. 48)", default: 6 },
          ],
        },
      },
    },
  },
  {
    name: "Pop-up Promocional",
    key: "popup_banner",
    config: {
      category: "Pop-ups e Engajamento",
      description:
        "Modal central guiado por imagem, com botão opcional. Dispensado pelo resto da sessão.",
      groups: {
        popup: {
          label: "Pop-up",
          fields: [
            { key: "image", type: "image", label: "Imagem da promoção", default: "" },
            { key: "background_color", type: "palette", label: "Cor de fundo", default: "#ffffff" },
            { key: "popup_width", type: "text", label: "Largura (ex.: 500px)", default: "500px" },
            { key: "delay_ms", type: "number", label: "Atraso para aparecer (ms)", default: 1200 },
            {
              key: "button_text",
              type: "text",
              label: "Texto do botão",
              bilingue: true,
              default: "",
            },
            { key: "button_url", type: "url", label: "Link do botão/imagem", default: "" },
            { key: "button_bg_color", type: "palette", label: "Cor do botão", default: "#7e22ce" },
            {
              key: "button_text_color",
              type: "palette",
              label: "Cor do texto do botão",
              default: "#ffffff",
            },
          ],
        },
      },
    },
  },
  {
    name: "Pop-up em Duas Colunas",
    key: "split_popup_banner",
    config: {
      category: "Pop-ups e Engajamento",
      description:
        "Diálogo com textos e dois botões opcionais à esquerda e imagem à direita. Dispensado pelo resto da sessão.",
      groups: {
        conteudo: {
          label: "Conteúdo",
          fields: [
            { key: "badge", type: "text", label: "Etiqueta", bilingue: true, default: "" },
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            {
              key: "description",
              type: "textarea",
              label: "Descrição",
              bilingue: true,
              default: "",
            },
            { key: "footer_text", type: "textarea", label: "Rodapé", bilingue: true, default: "" },
            { key: "delay_ms", type: "number", label: "Atraso para aparecer (ms)", default: 1200 },
          ],
        },
        botoes: {
          label: "Botões",
          fields: [
            {
              key: "primary_text",
              type: "text",
              label: "Botão 1 — texto",
              bilingue: true,
              default: "",
            },
            { key: "primary_url", type: "url", label: "Botão 1 — link", default: "" },
            {
              key: "secondary_text",
              type: "text",
              label: "Botão 2 — texto",
              bilingue: true,
              default: "",
            },
            { key: "secondary_url", type: "url", label: "Botão 2 — link", default: "" },
          ],
        },
        imagem: {
          label: "Imagem e cores",
          fields: [
            { key: "image", type: "image", label: "Imagem lateral", default: "" },
            {
              key: "image_background",
              type: "palette",
              label: "Fundo da imagem",
              default: "#d97757",
            },
            { key: "background_color", type: "palette", label: "Cor de fundo", default: "#222220" },
            { key: "text_color", type: "palette", label: "Cor do texto", default: "#f5f5f4" },
          ],
        },
      },
    },
  },
  {
    name: "Cupom",
    key: "coupon_banner",
    config: {
      category: "Pop-ups e Engajamento",
      description:
        "Cupom em estilo ticket com botão copiar e link para a carteira (/cupones). A aplicação automática no carrinho é um gancho futuro.",
      groups: {
        cupom: {
          label: "Cupom",
          fields: [
            { key: "title", type: "text", label: "Título", bilingue: true, default: "" },
            { key: "subtitle", type: "text", label: "Subtítulo", bilingue: true, default: "" },
            { key: "coupon_code", type: "text", label: "Código do cupom", default: "" },
            { key: "image", type: "image", label: "Imagem", default: "" },
            { key: "cta_text", type: "text", label: "Texto do link", bilingue: true, default: "" },
            { key: "cta_url", type: "url", label: "Link (padrão: /cupones)", default: "" },
          ],
        },
        cores: {
          label: "Cores",
          fields: [
            { key: "bg_color", type: "palette", label: "Cor de fundo", default: "#111827" },
            { key: "text_color", type: "palette", label: "Cor do texto", default: "#ffffff" },
            { key: "code_bg_color", type: "palette", label: "Fundo do código", default: "#ffffff" },
            { key: "code_text_color", type: "palette", label: "Cor do código", default: "#111827" },
          ],
        },
      },
    },
  },
];
