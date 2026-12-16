// Contadores do painel: tudo que está "pendente de atenção" do admin, para os badges vermelhos da
// sidebar. Cada contador é uma pendência real (status do cadastro), não um número inventado.
// Um fn só, com todas as contagens em paralelo e resiliente: se uma consulta falhar (ex.: tabela
// crua do B2B ainda não criada), aquele contador volta 0 sem derrubar os outros.
// Atualizado pelo painel a cada minuto (só com a aba em foco).
import { createServerFn } from "@tanstack/react-start";

export type ContadoresAdmin = {
  cotacoes_site: number; // solicitações de «cotizar» do site ainda não respondidas
  cotacoes_atacado: number; // cotações de atacado (empresas) enviadas e não respondidas
  carrinhos: number; // carrinhos abandonados com contato e ainda não trabalhados
  clientes: number; // leads novos (ainda não contatados)
  vendas: number; // vendas abertas (a processar/enviar)
  pagamentos: number; // pagamentos pendentes de conferência
  fiscal: number; // notas fiscais com erro de emissão
  avaliacoes: number; // avaliações aguardando moderação
  mkt_denuncias: number; // denúncias do marketplace a revisar
  mkt_verificacoes: number; // pedidos de verificação de loja na fila
};

export const CONTADORES_VAZIO: ContadoresAdmin = {
  cotacoes_site: 0,
  cotacoes_atacado: 0,
  carrinhos: 0,
  clientes: 0,
  vendas: 0,
  pagamentos: 0,
  fiscal: 0,
  avaliacoes: 0,
  mkt_denuncias: 0,
  mkt_verificacoes: 0,
};

export const getContadoresAdminFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<ContadoresAdmin> => {
    const { assertAdmin } = await import("./auth.server");
    await assertAdmin();
    const { prisma } = await import("./prisma");

    // cada contagem protegida: uma falha vira 0, não quebra o painel
    const n = async (p: Promise<number>) => {
      try {
        return await p;
      } catch {
        return 0;
      }
    };
    const raw = async (p: Promise<Array<{ c: bigint }>>) => {
      try {
        return Number((await p)[0]?.c ?? 0);
      } catch {
        return 0;
      }
    };
    // carrinho só conta como "abandonado" depois de parado por um tempo (evita o carrinho ativo agora)
    const abandonadoAte = new Date(Date.now() - 20 * 60 * 1000);

    const [
      cotacoes_site,
      carrinhos,
      clientes,
      vendas,
      pagamentos,
      fiscal,
      avaliacoes,
      mkt_denuncias,
      mkt_verificacoes,
      cotacoes_atacado,
    ] = await Promise.all([
      n(prisma.quotes.count({ where: { status: "NOVA" } })),
      n(
        prisma.carrinhos.count({
          where: {
            etapa: "NOVO",
            qtd_itens: { gt: 0 },
            NOT: { contato_wa: null },
            updated_at: { lt: abandonadoAte },
          },
        }),
      ),
      n(prisma.leads.count({ where: { status: "NOVO" } })),
      n(prisma.vendas.count({ where: { status: "ABERTA" } })),
      n(prisma.pagamentos.count({ where: { status: "PENDENTE" } })),
      n(prisma.notas_fiscais.count({ where: { status: "ERRO" } })),
      n(prisma.avaliacoes.count({ where: { status: "PENDENTE" } })),
      n(prisma.mkt_denuncia.count({ where: { status: "PENDIENTE" } })),
      n(prisma.mkt_verificacao.count({ where: { status: "PENDIENTE" } })),
      raw(prisma.$queryRaw`SELECT COUNT(*) AS c FROM b2b_cotacoes WHERE status = 'ENVIADA'`),
    ]);

    return {
      cotacoes_site,
      cotacoes_atacado,
      carrinhos,
      clientes,
      vendas,
      pagamentos,
      fiscal,
      avaliacoes,
      mkt_denuncias,
      mkt_verificacoes,
    };
  },
);
