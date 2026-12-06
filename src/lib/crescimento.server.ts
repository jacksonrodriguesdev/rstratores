// Admin → Crescimento: a performance da empresa mês a mês, numa tela só.
// Junta o tráfego (resumos diários de analise_dia, somados por mês) com o financeiro
// (reaproveita relatorio() do Financeiro, então os números batem com aquela tela) e calcula
// a variação do último mês fechado vs. o anterior. Tudo ao vivo do banco, sem limite de 90 dias.
import { prisma } from "./prisma";
import { sqlHumano } from "./rastreio.server";
import { resumosDosDias, diasEntre, hojeLocal } from "./resumo-diario.server";
import { relatorio, mesAtual, somarMes } from "./financeiro.server";

const H = 3600_000;
const FUSO = -3 * H; // Uruguai (UTC−3)
const mesDe = (d: Date) => new Date(d.getTime() + FUSO).toISOString().slice(0, 7);
const inicioDoMes = (mes: string) => new Date(`${mes}-01T00:00:00.000-03:00`);

export type MesCrescimento = {
  mes: string; // AAAA-MM
  parcial: boolean; // mês corrente, ainda não fechado
  visitas: number;
  visitantes: number; // únicos no mês
  sessoes: number;
  whatsapp: number; // cliques de WhatsApp + cotações
  buscas: number;
  cadastros: number;
  faturamento: number; // R$
  vendas: number;
  lucroBruto: number; // R$
  resultado: number; // R$ (líquido)
  margem: number | null; // % margem bruta
};

type Varia = number | null; // fração: 0,17 = +17%
export type Crescimento = {
  meses: MesCrescimento[];
  totais: {
    visitas: number;
    visitantes: number;
    sessoes: number;
    whatsapp: number;
    buscas: number;
    faturamento: number;
    vendas: number;
    lucroBruto: number;
    resultado: number;
  };
  // Último mês fechado vs. o anterior
  variacao: {
    mesFechado: string;
    mesAnterior: string;
    visitas: Varia;
    visitantes: Varia;
    whatsapp: Varia;
    faturamento: Varia;
  } | null;
  mesCorrente: string;
  mesInicio: string;
};

export async function crescimento(): Promise<Crescimento> {
  const hoje = hojeLocal(); // AAAA-MM-DD (UY)
  const mesHoje = mesAtual(); // AAAA-MM

  // Primeiro mês com dados = o menor entre a 1ª visita e a 1ª venda (no máximo 12 meses atrás)
  const [primeiraVenda, primeiraVisita] = await Promise.all([
    prisma.vendas.findFirst({
      where: { status: { not: "CANCELADA" } },
      orderBy: { created_at: "asc" },
      select: { created_at: true },
    }),
    prisma.site_visits.findFirst({
      orderBy: { created_at: "asc" },
      select: { created_at: true },
    }),
  ]);
  const candidatos = [primeiraVenda?.created_at, primeiraVisita?.created_at]
    .filter((d): d is Date => !!d)
    .map(mesDe)
    .sort();
  const limite = somarMes(mesHoje, -11); // relatorio() só devolve 12 meses
  let mesInicio = candidatos[0] ?? mesHoje;
  if (mesInicio < limite) mesInicio = limite;

  const meses: string[] = [];
  for (let m = mesInicio; m <= mesHoje; m = somarMes(m, 1)) meses.push(m);

  // Tráfego: soma os resumos diários por mês (visitas, sessões, whatsapp, buscas, cadastros)
  const resumos = await resumosDosDias(diasEntre(`${mesInicio}-01`, hoje));
  const traf = new Map<
    string,
    { visitas: number; sessoes: number; whatsapp: number; buscas: number; cadastros: number }
  >();
  for (const r of resumos) {
    const m = r.dia.slice(0, 7);
    const t = traf.get(m) ?? { visitas: 0, sessoes: 0, whatsapp: 0, buscas: 0, cadastros: 0 };
    t.visitas += r.visitas;
    t.sessoes += r.sessoes;
    t.whatsapp += r.whatsapp;
    t.buscas += r.buscas;
    t.cadastros += r.cadastros;
    traf.set(m, t);
  }

  // Visitantes únicos por mês (direto no MySQL, sem robôs)
  const porMesUV = await prisma.$queryRawUnsafe<Array<{ mes: string; n: bigint }>>(
    `SELECT DATE_FORMAT(DATE_SUB(created_at, INTERVAL 3 HOUR), '%Y-%m') AS mes,
            COUNT(DISTINCT visitor_id) AS n
     FROM site_visits
     WHERE visitor_id IS NOT NULL AND path NOT LIKE '/_evento/%'
       AND created_at >= ? AND ${sqlHumano()}
     GROUP BY mes`,
    inicioDoMes(mesInicio),
  );
  const uvMes = new Map(porMesUV.map((x) => [x.mes, Number(x.n)]));

  // Financeiro por mês: reaproveita a tabela de 12 meses do Financeiro
  const rel = await relatorio(mesHoje);
  const finMes = new Map(rel.meses.map((m) => [m.mes, m]));

  const linhas: MesCrescimento[] = meses.map((m) => {
    const t = traf.get(m) ?? { visitas: 0, sessoes: 0, whatsapp: 0, buscas: 0, cadastros: 0 };
    const f = finMes.get(m);
    return {
      mes: m,
      parcial: m === mesHoje,
      visitas: t.visitas,
      visitantes: uvMes.get(m) ?? 0,
      sessoes: t.sessoes,
      whatsapp: t.whatsapp,
      buscas: t.buscas,
      cadastros: t.cadastros,
      faturamento: f?.receita ?? 0,
      vendas: f?.vendas ?? 0,
      lucroBruto: f?.lucroBruto ?? 0,
      resultado: f?.resultado ?? 0,
      margem: f?.margemBruta ?? null,
    };
  });

  // Variação: último mês fechado vs. o anterior
  const fechados = linhas.filter((l) => !l.parcial);
  const ult = fechados[fechados.length - 1];
  const ant = fechados[fechados.length - 2];
  const varia = (a?: number, b?: number): Varia => (b && b > 0 ? (a! - b) / b : null);
  const variacao =
    ult && ant
      ? {
          mesFechado: ult.mes,
          mesAnterior: ant.mes,
          visitas: varia(ult.visitas, ant.visitas),
          visitantes: varia(ult.visitantes, ant.visitantes),
          whatsapp: varia(ult.whatsapp, ant.whatsapp),
          faturamento: varia(ult.faturamento, ant.faturamento),
        }
      : null;

  const soma = (k: keyof MesCrescimento) => linhas.reduce((a, l) => a + (Number(l[k]) || 0), 0);
  // Visitantes únicos no período inteiro (não é a soma dos meses)
  const [tv] = await prisma.$queryRawUnsafe<Array<{ n: bigint }>>(
    `SELECT COUNT(DISTINCT visitor_id) AS n FROM site_visits
     WHERE visitor_id IS NOT NULL AND path NOT LIKE '/_evento/%'
       AND created_at >= ? AND ${sqlHumano()}`,
    inicioDoMes(mesInicio),
  );

  return {
    meses: linhas,
    totais: {
      visitas: soma("visitas"),
      visitantes: Number(tv?.n ?? 0),
      sessoes: soma("sessoes"),
      whatsapp: soma("whatsapp"),
      buscas: soma("buscas"),
      faturamento: soma("faturamento"),
      vendas: soma("vendas"),
      lucroBruto: soma("lucroBruto"),
      resultado: soma("resultado"),
    },
    variacao,
    mesCorrente: mesHoje,
    mesInicio,
  };
}
