// Linha de peças para CAMINHÕES (fornecedor Roni Chaves). As peças ficam na tabela `products`
// com linha='CAMINHOES' e aparecem na loja normal (/loja) pelo filtro "Línea", traduzidas na
// exibição (pecas-es.ts) e sem preço ("consultar"). Aqui fica só o liga/desliga da linha inteira
// (chave `caminhoes_ativa` em configuracoes) e a contagem para o admin.

const CHAVE = "caminhoes_ativa";

// A linha inteira está ligada? Padrão: desligada até o admin ativar.
export async function linhaCaminhoesAtiva(): Promise<boolean> {
  const { prisma } = await import("./prisma");
  const r = await prisma.configuracoes.findUnique({ where: { chave: CHAVE } });
  return r?.valor === "1";
}

export async function definirLinhaCaminhoes(ativa: boolean): Promise<void> {
  const { prisma } = await import("./prisma");
  await prisma.configuracoes.upsert({
    where: { chave: CHAVE },
    create: { chave: CHAVE, valor: ativa ? "1" : "0" },
    update: { valor: ativa ? "1" : "0" },
  });
}

export async function contagemCaminhoes(): Promise<{ total: number; montadoras: number }> {
  const { prisma } = await import("./prisma");
  const r = await prisma.$queryRawUnsafe<{ total: bigint; montadoras: bigint }[]>(
    `SELECT COUNT(*) AS total, COUNT(DISTINCT marca) AS montadoras FROM products WHERE linha='CAMINHOES'`,
  );
  return { total: Number(r[0]?.total || 0), montadoras: Number(r[0]?.montadoras || 0) };
}

// Peça real em estoque com foto, para as páginas de SEO linkarem direto a /produto/<sku>
// (passa autoridade do hub forte para a página da peça — melhora o ranking das peças).
export type DestaqueCamion = {
  sku: string;
  codigo: string;
  nome: string; // nome original (pt, do cadastro)
  nomeEs: string | null;
  imagem: string | null;
  marca: string | null;
};

// Busca peças reais de caminhão com foto. Filtros opcionais: montadora (marca), grupo (categoria)
// e termo livre (modelo/peça — busca em nome e veículos compatíveis = sinal de aplicação/fitment).
export async function destaquesCamiones(opts: {
  marca?: string;
  categoria?: string;
  q?: string;
  limit?: number;
}): Promise<DestaqueCamion[]> {
  const { prisma } = await import("./prisma");
  const limit = Math.min(Math.max(opts.limit ?? 12, 1), 24);
  const where: any = {
    linha: "CAMINHOES",
    imagem_principal: { not: null },
  };
  if (opts.marca) where.marca = opts.marca;
  if (opts.categoria) where.categoria = opts.categoria;
  if (opts.q && opts.q.trim()) {
    const q = opts.q.trim();
    where.OR = [
      { nome: { contains: q } },
      { nome_es: { contains: q } },
      { veiculos_compativeis: { contains: q } },
    ];
  }
  const rows = await prisma.products.findMany({
    where,
    select: {
      sku: true,
      codigo_fabricante: true,
      nome: true,
      nome_es: true,
      imagem_principal: true,
      marca: true,
    },
    orderBy: [{ estoque: "desc" }, { updated_at: "desc" }],
    take: limit,
  });
  return rows.map((r) => ({
    sku: r.sku,
    codigo: r.codigo_fabricante || r.sku,
    nome: r.nome,
    nomeEs: r.nome_es,
    imagem: r.imagem_principal,
    marca: r.marca,
  }));
}

// Resumo para as páginas de SEO: total + peças por montadora e por grupo/categoria + destaques.
// Fica em cache de memória (muda pouco) por alguns minutos.
type ResumoCamiones = {
  total: number;
  comFoto: number;
  porMarca: Record<string, number>;
  porCategoria: Record<string, number>;
  destaques: DestaqueCamion[];
};
let cacheResumo: { quando: number; dados: ResumoCamiones } | null = null;
export async function resumoCamiones(): Promise<ResumoCamiones> {
  if (cacheResumo && Date.now() - cacheResumo.quando < 10 * 60_000) return cacheResumo.dados;
  const { prisma } = await import("./prisma");
  const [tot, marcas, cats, destaques] = await Promise.all([
    prisma.$queryRawUnsafe<{ total: bigint; comFoto: bigint }[]>(
      `SELECT COUNT(*) AS total, SUM(imagem_principal IS NOT NULL) AS comFoto FROM products WHERE linha='CAMINHOES'`,
    ),
    prisma.$queryRawUnsafe<{ marca: string | null; c: bigint }[]>(
      `SELECT marca, COUNT(*) AS c FROM products WHERE linha='CAMINHOES' GROUP BY marca`,
    ),
    prisma.$queryRawUnsafe<{ categoria: string | null; c: bigint }[]>(
      `SELECT categoria, COUNT(*) AS c FROM products WHERE linha='CAMINHOES' GROUP BY categoria`,
    ),
    destaquesCamiones({ limit: 12 }),
  ]);
  const porMarca: Record<string, number> = {};
  for (const r of marcas) if (r.marca) porMarca[r.marca] = Number(r.c);
  const porCategoria: Record<string, number> = {};
  for (const r of cats) if (r.categoria) porCategoria[r.categoria] = Number(r.c);
  const dados: ResumoCamiones = {
    total: Number(tot[0]?.total || 0),
    comFoto: Number(tot[0]?.comFoto || 0),
    porMarca,
    porCategoria,
    destaques,
  };
  cacheResumo = { quando: Date.now(), dados };
  return dados;
}
