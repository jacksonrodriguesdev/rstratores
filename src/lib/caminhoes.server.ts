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

// Resumo para as páginas de SEO: total + peças por montadora e por grupo/categoria.
// Fica em cache de memória (muda pouco) por alguns minutos.
type ResumoCamiones = {
  total: number;
  comFoto: number;
  porMarca: Record<string, number>;
  porCategoria: Record<string, number>;
};
let cacheResumo: { quando: number; dados: ResumoCamiones } | null = null;
export async function resumoCamiones(): Promise<ResumoCamiones> {
  if (cacheResumo && Date.now() - cacheResumo.quando < 10 * 60_000) return cacheResumo.dados;
  const { prisma } = await import("./prisma");
  const [tot, marcas, cats] = await Promise.all([
    prisma.$queryRawUnsafe<{ total: bigint; comFoto: bigint }[]>(
      `SELECT COUNT(*) AS total, SUM(imagem_principal IS NOT NULL) AS comFoto FROM products WHERE linha='CAMINHOES'`,
    ),
    prisma.$queryRawUnsafe<{ marca: string | null; c: bigint }[]>(
      `SELECT marca, COUNT(*) AS c FROM products WHERE linha='CAMINHOES' GROUP BY marca`,
    ),
    prisma.$queryRawUnsafe<{ categoria: string | null; c: bigint }[]>(
      `SELECT categoria, COUNT(*) AS c FROM products WHERE linha='CAMINHOES' GROUP BY categoria`,
    ),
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
  };
  cacheResumo = { quando: Date.now(), dados };
  return dados;
}
