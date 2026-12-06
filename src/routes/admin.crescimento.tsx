import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import {
  TrendingUp,
  TrendingDown,
  Eye,
  Users,
  MessageCircle,
  ShoppingBag,
  Wallet,
  Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { EChart } from "@/components/admin/EChart";
import { crescimentoFn } from "@/lib/crescimento";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/crescimento")({
  component: CrescimentoPage,
});

const VERDE = "#0b7a3b";
const AZUL = "#2563eb";
const OURO = "#f59e0b";
const WA = "#25D366";

const n = (v: number) => Math.round(v).toLocaleString("pt-BR");
const reais = (v: number) => `R$ ${Math.round(v).toLocaleString("pt-BR")}`;
const pct = (v: number) => `${(v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
const MESES_PT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];
const rotuloMes = (m: string) => {
  const [a, mm] = m.split("-");
  return `${MESES_PT[Number(mm) - 1]}/${a.slice(2)}`;
};

function Kpi({
  rotulo,
  valor,
  sub,
  icone: Icone,
  destaque,
  cor,
}: {
  rotulo: string;
  valor: string;
  sub?: ReactNode;
  icone: typeof Eye;
  destaque?: boolean;
  cor?: string;
}) {
  return (
    <Card className={cn("p-4", destaque && "border-primary/40 bg-primary/5")}>
      <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <Icone className="h-3.5 w-3.5" style={cor ? { color: cor } : undefined} /> {rotulo}
      </p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{valor}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </Card>
  );
}

// Seta de variação (verde p/ cima, vermelha p/ baixo)
function Seta({ v }: { v: number | null }) {
  if (v == null) return <span className="text-muted-foreground">—</span>;
  const up = v >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-semibold",
        up ? "text-emerald-700" : "text-red-600",
      )}
    >
      {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
      {up ? "+" : "−"}
      {pct(Math.abs(v))}
    </span>
  );
}

function CrescimentoPage() {
  const { data: d } = useQuery({ queryKey: ["crescimento"], queryFn: () => crescimentoFn() });

  if (!d)
    return (
      <Card className="flex h-64 items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Calculando a performance mês a mês…
      </Card>
    );

  const { meses, totais, variacao } = d;
  const rotulos = meses.map((m) => rotuloMes(m.mes) + (m.parcial ? " *" : ""));

  // Leitura automática
  const leitura = (() => {
    if (!variacao)
      return "Ainda não há dois meses fechados para comparar — a curva de crescimento aparece assim que o mês atual fechar.";
    const pubUp = (variacao.visitas ?? 0) >= 0;
    const fatUp = (variacao.faturamento ?? 0) >= 0;
    const mf = rotuloMes(variacao.mesFechado);
    const ma = rotuloMes(variacao.mesAnterior);
    const partes: string[] = [];
    if (variacao.visitas != null)
      partes.push(
        `o público ${pubUp ? "cresceu" : "caiu"} ${pct(Math.abs(variacao.visitas))} em visitas`,
      );
    if (variacao.faturamento != null)
      partes.push(
        `o faturamento ${fatUp ? "subiu" : "recuou"} ${pct(Math.abs(variacao.faturamento))}`,
      );
    let fecho = "";
    if (pubUp && fatUp) fecho = " Estamos crescendo nas duas pontas. 🚀";
    else if (pubUp && !fatUp)
      fecho =
        " O público cresce, mas o faturamento oscila — normal num negócio de ticket alto, em que poucas vendas grandes mudam o mês. O foco é converter melhor quem já chega.";
    else if (!pubUp && fatUp)
      fecho = " Menos visitas, porém vendendo melhor: a qualidade do tráfego compensou.";
    else
      fecho =
        " Mês mais fraco nas duas pontas — vale reforçar anúncios e reativar quem já comprou.";
    return `De ${ma} para ${mf}, ${partes.join(" e ")}.${fecho}`;
  })();

  // Gráfico de público (mesma unidade: contagens)
  const opPublico = {
    tooltip: { trigger: "axis" },
    legend: { bottom: 0 },
    grid: { left: 48, right: 16, top: 16, bottom: 48 },
    xAxis: { type: "category", data: rotulos },
    yAxis: { type: "value" },
    series: [
      {
        name: "Visitas",
        type: "bar",
        data: meses.map((m) => m.visitas),
        color: VERDE,
        barMaxWidth: 46,
      },
      {
        name: "Visitantes",
        type: "line",
        smooth: true,
        data: meses.map((m) => m.visitantes),
        color: AZUL,
      },
      {
        name: "Pedidos WhatsApp",
        type: "line",
        smooth: true,
        data: meses.map((m) => m.whatsapp),
        color: WA,
      },
    ],
  };

  // Gráfico financeiro (R$)
  const opFin = {
    tooltip: { trigger: "axis", valueFormatter: (v: number) => reais(v) },
    legend: { bottom: 0 },
    grid: { left: 64, right: 16, top: 16, bottom: 48 },
    xAxis: { type: "category", data: rotulos },
    yAxis: { type: "value", axisLabel: { formatter: (v: number) => "R$ " + n(v) } },
    series: [
      {
        name: "Faturamento",
        type: "bar",
        data: meses.map((m) => m.faturamento),
        color: VERDE,
        barMaxWidth: 46,
      },
      {
        name: "Resultado",
        type: "bar",
        data: meses.map((m) => m.resultado),
        color: OURO,
        barMaxWidth: 46,
      },
    ],
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <TrendingUp className="h-6 w-6 text-primary" /> Crescimento da empresa
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Performance mês a mês — público e dinheiro juntos, ao vivo do banco. O mês marcado com{" "}
          <b>*</b> ainda está em andamento.
        </p>
      </div>

      {/* Leitura automática */}
      <Card className="border-primary/30 bg-primary/5 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-primary">Estamos crescendo?</p>
        <p className="mt-1 text-sm text-foreground">{leitura}</p>
        {variacao && (
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <span>
              Visitas <Seta v={variacao.visitas} />
            </span>
            <span>
              Visitantes <Seta v={variacao.visitantes} />
            </span>
            <span>
              WhatsApp <Seta v={variacao.whatsapp} />
            </span>
            <span>
              Faturamento <Seta v={variacao.faturamento} />
            </span>
            <span className="text-muted-foreground">
              ({rotuloMes(variacao.mesFechado)} vs {rotuloMes(variacao.mesAnterior)})
            </span>
          </div>
        )}
      </Card>

      {/* KPIs do período inteiro */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi
          rotulo="Faturamento"
          valor={reais(totais.faturamento)}
          icone={Wallet}
          destaque
          cor={VERDE}
        />
        <Kpi
          rotulo="Resultado líquido"
          valor={reais(totais.resultado)}
          icone={TrendingUp}
          sub="depois de custos e anúncios"
        />
        <Kpi rotulo="Vendas" valor={n(totais.vendas)} icone={ShoppingBag} />
        <Kpi rotulo="Visitas" valor={n(totais.visitas)} icone={Eye} />
        <Kpi rotulo="Visitantes" valor={n(totais.visitantes)} icone={Users} cor={AZUL} />
        <Kpi rotulo="Pedidos WhatsApp" valor={n(totais.whatsapp)} icone={MessageCircle} cor={WA} />
      </div>

      {/* Gráficos */}
      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-4">
          <h3 className="mb-2 text-sm font-semibold">Público por mês</h3>
          <EChart height={320} option={opPublico} />
        </Card>
        <Card className="p-4">
          <h3 className="mb-2 text-sm font-semibold">Faturamento e resultado por mês</h3>
          <EChart height={320} option={opFin} />
        </Card>
      </div>

      {/* Tabela */}
      <Card className="p-4">
        <h3 className="mb-3 text-sm font-semibold">Mês a mês</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-2">Mês</th>
                <th className="text-right">Visitas</th>
                <th className="text-right">Visitantes</th>
                <th className="text-right">WhatsApp</th>
                <th className="text-right">Buscas</th>
                <th className="text-right">Vendas</th>
                <th className="text-right">Faturamento</th>
                <th className="text-right">Resultado</th>
                <th className="text-right">Margem</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {meses.map((m) => (
                <tr key={m.mes} className={cn(m.parcial && "text-muted-foreground")}>
                  <td className="py-2 font-medium capitalize">
                    {rotuloMes(m.mes)}
                    {m.parcial && <span className="ml-1 text-xs">(parcial)</span>}
                  </td>
                  <td className="text-right tabular-nums">{n(m.visitas)}</td>
                  <td className="text-right tabular-nums">{n(m.visitantes)}</td>
                  <td className="text-right tabular-nums">{n(m.whatsapp)}</td>
                  <td className="text-right tabular-nums">{n(m.buscas)}</td>
                  <td className="text-right tabular-nums">{n(m.vendas)}</td>
                  <td className="text-right tabular-nums">{reais(m.faturamento)}</td>
                  <td
                    className={cn(
                      "text-right tabular-nums",
                      !m.parcial && m.resultado > 0 && "font-semibold text-emerald-700",
                      !m.parcial && m.resultado < 0 && "text-red-600",
                    )}
                  >
                    {reais(m.resultado)}
                  </td>
                  <td className="text-right tabular-nums">
                    {m.margem == null
                      ? "—"
                      : `${m.margem.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Tráfego somado dos resumos diários (sem robôs e sem a equipe); financeiro igual ao da tela
          de Financeiro. Atualiza sozinho a cada vez que você abre.
        </p>
      </Card>
    </div>
  );
}
