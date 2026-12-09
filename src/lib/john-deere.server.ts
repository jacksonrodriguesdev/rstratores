// Resumo da linha John Deere (tabela `agricolas`, marca 'John Deere') para as páginas de SEO:
// total, total com foto e contagem por categoria. Com cache em memória de 10 minutos.

export type ResumoJohnDeere = {
  total: number;
  comFoto: number;
  porCategoria: Record<string, number>;
};

let cacheResumo: { quando: number; dados: ResumoJohnDeere } | null = null;

export async function resumoJohnDeere(): Promise<ResumoJohnDeere> {
  if (cacheResumo && Date.now() - cacheResumo.quando < 10 * 60_000) return cacheResumo.dados;
  const { prisma } = await import("./prisma");
  const [tot, cats] = await Promise.all([
    prisma.$queryRawUnsafe<{ total: bigint; comFoto: bigint }[]>(
      `SELECT COUNT(*) AS total, SUM(imagem_principal IS NOT NULL AND imagem_principal<>'') AS comFoto FROM agricolas WHERE marca='John Deere'`,
    ),
    prisma.$queryRawUnsafe<{ categoria: string | null; c: bigint }[]>(
      `SELECT categoria, COUNT(*) AS c FROM agricolas WHERE marca='John Deere' GROUP BY categoria`,
    ),
  ]);
  const porCategoria: Record<string, number> = {};
  for (const r of cats) if (r.categoria) porCategoria[r.categoria] = Number(r.c);
  const dados: ResumoJohnDeere = {
    total: Number(tot[0]?.total || 0),
    comFoto: Number(tot[0]?.comFoto || 0),
    porCategoria,
  };
  cacheResumo = { quando: Date.now(), dados };
  return dados;
}
