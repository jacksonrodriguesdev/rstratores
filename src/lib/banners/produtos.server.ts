// Resolve produtos para os banners dinâmicos (slider, flash sale, carrosséis…).
// Pré-calcula o preço nas duas moedas (o card escolhe pela língua) para funcionar tanto no
// site quanto na prévia do admin, sem depender de contextos (carrinho/campanha). Ver docs/CMS_BANNERS.md.
import { prisma } from "../prisma";
import { configPrecos } from "../precos.server";
import { precoVenda, type PrecoFinal } from "../precos";

export type FonteProduto = "ofertas" | "novidades" | "categoria" | "marca" | "manual";

// Produto enxuto para render em banner (nome bilíngue + preço já calculado).
export type BannerProduto = {
  sku: string;
  nome: string;
  nome_es: string | null;
  codigo: string;
  marca: string | null;
  imagem: string | null;
  preco: PrecoFinal | null;
};

const imagemUrl = (ref: string | null | undefined): string | null => {
  if (!ref) return null;
  if (ref.startsWith("http://") || ref.startsWith("https://") || ref.startsWith("/")) return ref;
  return `/uploads/${ref}`;
};

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

export async function resolverProdutos(input: {
  fonte: FonteProduto;
  categoria?: string | null;
  marca?: string | null;
  skus?: string[];
  limit?: number;
}): Promise<BannerProduto[]> {
  const limit = clamp(Number(input.limit) || 12, 1, 24);
  let rows: Array<Record<string, unknown>>;

  if (input.fonte === "manual") {
    const skus = (input.skus ?? [])
      .map((s) => String(s).trim())
      .filter(Boolean)
      .slice(0, limit);
    if (!skus.length) return [];
    const achados = await prisma.agricolas.findMany({ where: { sku: { in: skus } } });
    const porSku = new Map(achados.map((r) => [r.sku, r as Record<string, unknown>]));
    rows = skus.map((s) => porSku.get(s)).filter(Boolean) as Array<Record<string, unknown>>;
  } else {
    const where: Record<string, unknown> = {
      duplicado_de: null,
      category_id: { not: null },
      estoque: { gt: 0 },
    };
    let orderBy: Record<string, "asc" | "desc"> = { updated_at: "desc" };
    if (input.fonte === "ofertas") where.valor_promocional = { gt: 0 };
    else if (input.fonte === "novidades") orderBy = { created_at: "desc" };
    else if (input.fonte === "categoria" && input.categoria) where.categoria = input.categoria;
    else if (input.fonte === "marca" && input.marca) where.marca = input.marca;
    rows = (await prisma.agricolas.findMany({ where, orderBy, take: limit })) as Array<
      Record<string, unknown>
    >;
  }

  const cfg = await configPrecos().catch(() => null);
  return rows.map((r) => {
    const marcaConfirmada = r.marca_confirmada !== false;
    return {
      sku: String(r.sku),
      nome: String(r.nome ?? ""),
      nome_es: (r.nome_es as string) ?? null,
      codigo: String((r.codigo_fabricante as string) || r.sku).toUpperCase(),
      marca: marcaConfirmada ? ((r.marca as string) ?? null) : null,
      imagem: imagemUrl(r.imagem_principal as string),
      preco: precoVenda(
        {
          sku: r.sku as string,
          categoria: r.categoria as string,
          marca: r.marca as string,
          preco_brl: r.preco_brl as number,
          preco_modo: r.preco_modo as string,
          preco_uyu: r.preco_uyu as number,
          valor_promocional: r.valor_promocional as number,
        },
        cfg,
      ),
    };
  });
}

// Categoria enxuta para os banners de categorias (hero/cards).
export type BannerCategoria = {
  id: number;
  nome: string;
  imagem: string | null;
  link: string;
  total: number;
};

// Resolve categorias (raiz da linha agrícola) com imagem, link e contagem de peças.
export async function resolverCategorias(input?: {
  limit?: number;
  somenteComImagem?: boolean;
}): Promise<BannerCategoria[]> {
  const limit = clamp(Number(input?.limit) || 12, 1, 48);
  const cats = await prisma.categories.findMany({
    where: { parent_id: null, linha: "AGRICOLA" },
    orderBy: { nome: "asc" },
  });
  const contagens = await prisma.agricolas.groupBy({
    by: ["categoria"],
    where: { duplicado_de: null, category_id: { not: null }, estoque: { gt: 0 } },
    _count: { _all: true },
  });
  const porNome = new Map(contagens.map((c) => [c.categoria, c._count._all]));
  return cats
    .map((c) => ({
      id: c.id,
      nome: c.nome,
      imagem: imagemUrl(c.image_path),
      link: `/loja?categoria=${encodeURIComponent(c.nome)}`,
      total: porNome.get(c.nome) ?? 0,
    }))
    .filter((c) => (input?.somenteComImagem ? !!c.imagem : true))
    .slice(0, limit);
}

// Opções para os seletores do admin (categorias e marcas existentes, com contagem).
export async function facetasCatalogo(): Promise<{
  categorias: string[];
  marcas: string[];
}> {
  const [cats, marcas] = await Promise.all([
    prisma.agricolas.groupBy({
      by: ["categoria"],
      where: { duplicado_de: null, category_id: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { categoria: "desc" } },
      take: 200,
    }),
    prisma.agricolas.groupBy({
      by: ["marca"],
      where: { duplicado_de: null, marca_confirmada: true },
      _count: { _all: true },
      orderBy: { _count: { marca: "desc" } },
      take: 200,
    }),
  ]);
  return {
    categorias: cats.map((c) => c.categoria).filter((c): c is string => !!c),
    marcas: marcas.map((m) => m.marca).filter((m): m is string => !!m),
  };
}
