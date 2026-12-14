// Camada de dados do CMS de banners (Prisma). Ver docs/CMS_BANNERS.md.
// Só é importado dentro de server functions (banners.ts) ou de outro código de servidor.
import { prisma } from "../prisma";
import type {
  Banner,
  BannerTemplate,
  Pagina,
  Pais,
  StatusBanner,
  TemplateConfig,
  Idioma,
  DadosBanner,
} from "./tipos";
import { bannerVisivel } from "./tipos";

const parseConfig = (s: string): TemplateConfig => {
  try {
    return JSON.parse(s) as TemplateConfig;
  } catch {
    return { category: "Outros", groups: {} };
  }
};
const parseData = (s: string): DadosBanner => {
  try {
    return s ? (JSON.parse(s) as DadosBanner) : {};
  } catch {
    return {};
  }
};

type TemplateRow = { id: number; name: string; key: string; config: string };
const mapTemplate = (t: TemplateRow): BannerTemplate => ({
  id: t.id,
  name: t.name,
  key: t.key,
  config: parseConfig(t.config),
});

type BannerRow = {
  id: number;
  parent_banner_id: number | null;
  banner_template_id: number;
  internal_title: string;
  page: string;
  pais: string;
  position: number;
  data: string;
  status: string;
  published_at: Date | null;
  template?: TemplateRow | null;
};
const mapBanner = (b: BannerRow): Banner => ({
  id: b.id,
  parent_banner_id: b.parent_banner_id,
  banner_template_id: b.banner_template_id,
  internal_title: b.internal_title,
  page: b.page as Pagina,
  pais: b.pais as Pais,
  position: b.position,
  data: parseData(b.data),
  status: b.status as StatusBanner,
  published_at: b.published_at ? b.published_at.toISOString() : null,
  template: b.template ? mapTemplate(b.template) : undefined,
});

// -------------------------------------------------------------------- Templates (catálogo)
export async function listTemplates(): Promise<BannerTemplate[]> {
  const rows = await prisma.banner_templates.findMany({ orderBy: { name: "asc" } });
  return rows.map(mapTemplate);
}

export async function getTemplateByKey(key: string): Promise<BannerTemplate | null> {
  const t = await prisma.banner_templates.findUnique({ where: { key } });
  return t ? mapTemplate(t) : null;
}

// Grava/atualiza um template do catálogo (usado pelo seed de templates.ts).
export async function upsertTemplate(input: {
  name: string;
  key: string;
  config: TemplateConfig;
}): Promise<void> {
  const config = JSON.stringify(input.config);
  await prisma.banner_templates.upsert({
    where: { key: input.key },
    create: { name: input.name, key: input.key, config },
    update: { name: input.name, config },
  });
}

// -------------------------------------------------------------------- Banners (admin)
export async function listBanners(page?: Pagina): Promise<Banner[]> {
  const rows = await prisma.banners.findMany({
    where: page ? { page } : undefined,
    include: { template: true },
    orderBy: [{ page: "asc" }, { position: "asc" }, { id: "asc" }],
  });
  return rows.map(mapBanner);
}

export async function getBanner(id: number): Promise<Banner | null> {
  const b = await prisma.banners.findUnique({ where: { id }, include: { template: true } });
  return b ? mapBanner(b) : null;
}

export async function createBanner(input: {
  banner_template_id: number;
  internal_title: string;
  page: Pagina;
  pais: Pais;
  data: DadosBanner;
  status?: StatusBanner;
}): Promise<Banner> {
  const max = await prisma.banners.aggregate({
    _max: { position: true },
    where: { page: input.page },
  });
  const status = input.status ?? "draft";
  const b = await prisma.banners.create({
    data: {
      banner_template_id: input.banner_template_id,
      internal_title: input.internal_title,
      page: input.page,
      pais: input.pais,
      position: (max._max.position ?? 0) + 1,
      data: JSON.stringify(input.data ?? {}),
      status,
      published_at: status === "published" ? new Date() : null,
    },
    include: { template: true },
  });
  return mapBanner(b);
}

export async function updateBanner(
  id: number,
  input: {
    internal_title?: string;
    page?: Pagina;
    pais?: Pais;
    data?: DadosBanner;
    status?: StatusBanner;
  },
): Promise<Banner> {
  const atual = await prisma.banners.findUniqueOrThrow({ where: { id } });
  const status = input.status ?? (atual.status as StatusBanner);
  // Publicado sem data de publicação → marca agora. Rascunho → limpa a data.
  let published_at = atual.published_at;
  if (status === "published" && !published_at) published_at = new Date();
  if (status === "draft") published_at = null;

  const b = await prisma.banners.update({
    where: { id },
    data: {
      ...(input.internal_title !== undefined ? { internal_title: input.internal_title } : {}),
      ...(input.page !== undefined ? { page: input.page } : {}),
      ...(input.pais !== undefined ? { pais: input.pais } : {}),
      ...(input.data !== undefined ? { data: JSON.stringify(input.data) } : {}),
      status,
      published_at,
    },
    include: { template: true },
  });
  return mapBanner(b);
}

export async function deleteBanner(id: number): Promise<void> {
  await prisma.banners.delete({ where: { id } });
}

export async function reorderBanners(
  itens: Array<{ id: number; position: number }>,
): Promise<void> {
  await prisma.$transaction(
    itens.map((i) =>
      prisma.banners.update({ where: { id: i.id }, data: { position: i.position } }),
    ),
  );
}

// -------------------------------------------------------------------- Composição pública
// Banners publicados de uma página, filtrados por país/idioma, na ordem. product e
// product_after_reviews compartilham as regras (um é a área antes, outro depois das avaliações).
export async function composePage(page: Pagina, idioma: Idioma): Promise<Banner[]> {
  const pages: Pagina[] =
    page === "product" || page === "product_after_reviews"
      ? ["product", "product_after_reviews"]
      : [page];
  const rows = await prisma.banners.findMany({
    where: {
      page: { in: pages },
      status: "published",
      published_at: { not: null, lte: new Date() },
    },
    include: { template: true },
    orderBy: [{ position: "asc" }, { id: "asc" }],
  });
  return rows.map(mapBanner).filter((b) => bannerVisivel(b.pais, idioma));
}

// -------------------------------------------------------------------- Interruptor da home
// Flag global: a home é montada pelo CMS novo (true) ou pelo Construtor antigo (false).
// Guardado em `configuracoes` (chave home_cms_ativo = "1"/"0"). Padrão: desligado.
const CHAVE_HOME_CMS = "home_cms_ativo";

export async function getHomeCmsAtivo(): Promise<boolean> {
  const r = await prisma.configuracoes.findUnique({ where: { chave: CHAVE_HOME_CMS } });
  return r?.valor === "1";
}

export async function setHomeCmsAtivo(ativo: boolean): Promise<boolean> {
  const valor = ativo ? "1" : "0";
  await prisma.configuracoes.upsert({
    where: { chave: CHAVE_HOME_CMS },
    create: { chave: CHAVE_HOME_CMS, valor },
    update: { valor },
  });
  return ativo;
}
