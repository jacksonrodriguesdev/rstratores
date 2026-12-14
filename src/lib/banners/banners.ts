// Server functions do CMS de banners (fronteira cliente↔servidor). Ver docs/CMS_BANNERS.md.
// Leitura = GET; escrita = POST com assertAdmin. A composição pública não exige admin.
import { createServerFn } from "@tanstack/react-start";
import type { Pagina, Pais, StatusBanner, Idioma, TemplateConfig, DadosBanner } from "./tipos";
import type { FonteProduto } from "./produtos.server";

export const listTemplates = createServerFn({ method: "GET" }).handler(async () => {
  return await (await import("./banners.server")).listTemplates();
});

export const listBanners = createServerFn({ method: "GET" })
  .validator((d: { page?: Pagina } | undefined) => d ?? {})
  .handler(async ({ data }) => {
    return await (await import("./banners.server")).listBanners(data.page);
  });

export const getBanner = createServerFn({ method: "GET" })
  .validator((d: { id: number }) => d)
  .handler(async ({ data }) => {
    return await (await import("./banners.server")).getBanner(data.id);
  });

export const composePage = createServerFn({ method: "GET" })
  .validator((d: { page: Pagina; idioma: Idioma }) => d)
  .handler(async ({ data }) => {
    return await (await import("./banners.server")).composePage(data.page, data.idioma);
  });

// Interruptor da home: CMS novo (true) ou Construtor antigo (false). Leitura pública
// (a home decide o que renderizar); a escrita exige admin.
export const getHomeCmsAtivo = createServerFn({ method: "GET" }).handler(async () => {
  return await (await import("./banners.server")).getHomeCmsAtivo();
});

export const setHomeCmsAtivo = createServerFn({ method: "POST" })
  .validator((d: { ativo: boolean }) => d)
  .handler(async ({ data }) => {
    await (await import("../auth.server")).assertAdmin();
    return await (await import("./banners.server")).setHomeCmsAtivo(data.ativo);
  });

export const createBanner = createServerFn({ method: "POST" })
  .validator(
    (d: {
      banner_template_id: number;
      internal_title: string;
      page: Pagina;
      pais: Pais;
      data: DadosBanner;
      status?: StatusBanner;
    }) => d,
  )
  .handler(async ({ data }) => {
    await (await import("../auth.server")).assertAdmin();
    return await (await import("./banners.server")).createBanner(data);
  });

export const updateBanner = createServerFn({ method: "POST" })
  .validator(
    (d: {
      id: number;
      internal_title?: string;
      page?: Pagina;
      pais?: Pais;
      data?: DadosBanner;
      status?: StatusBanner;
    }) => d,
  )
  .handler(async ({ data }) => {
    await (await import("../auth.server")).assertAdmin();
    const { id, ...rest } = data;
    return await (await import("./banners.server")).updateBanner(id, rest);
  });

export const deleteBanner = createServerFn({ method: "POST" })
  .validator((d: { id: number }) => d)
  .handler(async ({ data }) => {
    await (await import("../auth.server")).assertAdmin();
    return await (await import("./banners.server")).deleteBanner(data.id);
  });

export const reorderBanners = createServerFn({ method: "POST" })
  .validator((d: { itens: Array<{ id: number; position: number }> }) => d)
  .handler(async ({ data }) => {
    await (await import("../auth.server")).assertAdmin();
    return await (await import("./banners.server")).reorderBanners(data.itens);
  });

// Grava/atualiza um template do catálogo (usado pelo seed; admin-only).
export const upsertTemplate = createServerFn({ method: "POST" })
  .validator((d: { name: string; key: string; config: TemplateConfig }) => d)
  .handler(async ({ data }) => {
    await (await import("../auth.server")).assertAdmin();
    return await (await import("./banners.server")).upsertTemplate(data);
  });

// Produtos para os banners dinâmicos (público). Preço já calculado por país no servidor.
export const resolverProdutosBanner = createServerFn({ method: "GET" })
  .validator(
    (d: {
      fonte: FonteProduto;
      categoria?: string | null;
      marca?: string | null;
      skus?: string[];
      limit?: number;
    }) => d,
  )
  .handler(async ({ data }) => {
    return await (await import("./produtos.server")).resolverProdutos(data);
  });

// Resolve categorias (raiz da linha agrícola) p/ os banners de categorias.
export const resolverCategoriasBanner = createServerFn({ method: "GET" })
  .validator((d: { limit?: number; somenteComImagem?: boolean }) => d)
  .handler(async ({ data }) => {
    return await (await import("./produtos.server")).resolverCategorias(data);
  });

// Categorias e marcas existentes, p/ os seletores do admin.
export const facetasCatalogo = createServerFn({ method: "GET" }).handler(async () => {
  return await (await import("./produtos.server")).facetasCatalogo();
});
