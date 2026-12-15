// Colunas de contato do carrinho anônimo. A produção não roda `db push`, então as colunas novas
// do model `carrinhos` são criadas aqui na primeira vez (mesmo padrão de garantirColunasEmail()).
// Chamar antes de qualquer consulta do Prisma a `carrinhos`, senão o SELECT quebra até a coluna existir.
let colunas: Promise<void> | null = null;

const DEF: Record<string, string> = {
  contato_wa: "VARCHAR(32) NULL",
  contato_nome: "VARCHAR(120) NULL",
};

export function garantirColunasCarrinho() {
  colunas ??= (async () => {
    const { prisma } = await import("./prisma");
    const tem = await prisma.$queryRaw<Array<{ c: string }>>`
      SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'carrinhos'`;
    if (!tem.length) return; // tabela ainda não existe (banco vazio): o Prisma a cria no deploy
    const existe = new Set(tem.map((x) => x.c));
    for (const [coluna, def] of Object.entries(DEF))
      if (!existe.has(coluna))
        await prisma.$executeRawUnsafe(`ALTER TABLE \`carrinhos\` ADD COLUMN \`${coluna}\` ${def}`);
  })().catch((e) => {
    colunas = null;
    throw e;
  });
  return colunas;
}
