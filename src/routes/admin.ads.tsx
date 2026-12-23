import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { z } from "zod";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Megaphone,
  RefreshCw,
  Pause,
  Play,
  Pencil,
  Check,
  X,
  Copy,
  Link2,
  Unplug,
  AlertTriangle,
  CheckCircle2,
  History,
  Loader2,
  ChevronRight,
  Ban,
  ExternalLink,
  Settings,
  Plus,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  estadoAdsFn,
  salvarContasAdsFn,
  relatorioAdsFn,
  dashboardAdsFn,
  sincronizarAdsFn,
  statusCampanhaFn,
  orcamentoCampanhaFn,
  desconectarGoogleAdsFn,
  detalheCampanhaFn,
  statusItemAdsFn,
  lanceKeywordAdsFn,
  negativaAdsFn,
  sugestoesCampanhaFn,
  criarCampanhaFn,
  paginasMetaFn,
  criarCampanhaMetaFn,
  regrasAdsFn,
  salvarRegrasAdsFn,
  aplicarRegrasAdsFn,
} from "@/lib/ads";
import { cn } from "@/lib/utils";

// Admin → Central de Anúncios: Google Ads + Meta Ads lado a lado, cruzados com os pedidos pelo
// WhatsApp e as vendas registradas no site. Pausar/ativar e orçamento diário com confirmação.
export const Route = createFileRoute("/admin/ads")({
  validateSearch: z.object({ gads: z.string().optional(), msg: z.string().optional() }),
  component: CentralAnuncios,
});

const uyu = (v: number | null | undefined) =>
  v == null ? "—" : `$U ${Math.round(v).toLocaleString("es-UY")}`;
const moedaFmt = (v: number | null | undefined, m: string) =>
  v == null
    ? "—"
    : `${m === "UYU" ? "$U" : m === "BRL" ? "R$" : m === "USD" ? "US$" : m} ${v.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}`;
const n = (v: number) => Math.round(v).toLocaleString("pt-BR");
const div = (a: number | null, b: number) => (a != null && b > 0 ? a / b : null);
const dataBR = (d: string) => d.split("-").reverse().slice(0, 2).join("/");
const NOME: Record<string, string> = { GOOGLE: "Google Ads", META: "Meta (Facebook/Instagram)" };
const COR: Record<string, string> = { GOOGLE: "#1e8e3e", META: "#0866ff" };

function CentralAnuncios() {
  const { gads, msg } = Route.useSearch();
  const qc = useQueryClient();
  const [dias, setDias] = useState(30);
  const [ocupado, setOcupado] = useState(false);
  const [config, setConfig] = useState(false);
  const [criar, setCriar] = useState(false);
  useEffect(() => {
    if (gads === "ok") toast.success("Google Ads conectado. Importando as campanhas…");
    if (gads === "erro") toast.error(msg || "Não foi possível conectar o Google Ads.");
  }, [gads, msg]);

  const estado = useQuery({
    queryKey: ["ads-estado"],
    queryFn: () => estadoAdsFn(),
    refetchInterval: 30_000,
  });
  const rel = useQuery({
    queryKey: ["ads-rel", dias],
    queryFn: () => relatorioAdsFn({ data: { dias } }),
    refetchInterval: 60_000,
  });
  const recarregar = () => {
    qc.invalidateQueries({ queryKey: ["ads-rel"] });
    qc.invalidateQueries({ queryKey: ["ads-estado"] });
  };
  const atualizar = async () => {
    setOcupado(true);
    try {
      const r = await sincronizarAdsFn();
      const erros = Object.entries(r).filter(([, v]) => v?.erro);
      if (erros.length) erros.forEach(([p, v]) => toast.error(`${NOME[p]}: ${v.erro}`));
      else toast.success("Dados atualizados");
      recarregar();
    } finally {
      setOcupado(false);
    }
  };

  const algumaConta = estado.data && (estado.data.google.pronto || estado.data.meta.pronto);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-zinc-900">
            <Megaphone className="h-6 w-6 text-primary" /> Central de Anúncios
          </h1>
          <p className="text-sm text-zinc-500">
            Google Ads e Meta num lugar só: quanto gastamos, quantos pedidos e vendas vieram de cada
            campanha, e controle de pausa e orçamento.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[7, 14, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDias(d)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-semibold",
                dias === d
                  ? "bg-primary text-white"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200",
              )}
            >
              {d} dias
            </button>
          ))}
          {algumaConta && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={atualizar}
              disabled={ocupado}
            >
              <RefreshCw className={cn("h-4 w-4", ocupado && "animate-spin")} /> Atualizar agora
            </Button>
          )}
          {(estado.data?.google.pronto || estado.data?.meta.pronto) && (
            <Button size="sm" className="gap-1.5" onClick={() => setCriar(true)}>
              <Plus className="h-4 w-4" /> Criar campanha
            </Button>
          )}
          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setConfig(true)}>
            <Settings className="h-4 w-4" /> Configurar contas
          </Button>
        </div>
      </div>

      {estado.data && <ChipsStatus e={estado.data} onConfig={() => setConfig(true)} />}

      {criar && estado.data && (
        <ModalCriar estado={estado.data} onClose={() => setCriar(false)} aoCriar={recarregar} />
      )}

      {estado.data && (
        <Dialog open={config} onOpenChange={setConfig}>
          <DialogContent className="max-h-[88vh] max-w-3xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" /> Configurar contas de anúncios
              </DialogTitle>
              <DialogDescription>
                Conecte o Google Ads e o Meta. Os tokens ficam só no servidor.
              </DialogDescription>
            </DialogHeader>
            <Contas e={estado.data} aoMudar={recarregar} />
          </DialogContent>
        </Dialog>
      )}

      {rel.isLoading ? (
        <p className="flex items-center gap-2 text-sm text-zinc-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Carregando…
        </p>
      ) : rel.data && rel.data.campanhas.length ? (
        <Painel r={rel.data} aoMudar={recarregar} dias={dias} />
      ) : algumaConta ? (
        <Card className="p-5 text-sm text-zinc-600">
          Nenhuma campanha importada ainda. Clique em <b>Atualizar agora</b> (a primeira importação
          traz 90 dias).
        </Card>
      ) : (
        <Card className="flex flex-col items-start gap-3 p-6 text-sm text-zinc-600">
          <p>
            Nenhuma conta conectada ainda. Conecte o Google Ads e/ou o Meta para ver os dados das
            campanhas aqui.
          </p>
          <Button size="sm" className="gap-1.5" onClick={() => setConfig(true)}>
            <Settings className="h-4 w-4" /> Configurar contas
          </Button>
        </Card>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Contas
function Contas({
  e,
  aoMudar,
}: {
  e: Awaited<ReturnType<typeof estadoAdsFn>>;
  aoMudar: () => void;
}) {
  const [campos, setCampos] = useState(e.campos);
  const [salvando, setSalvando] = useState(false);
  useEffect(() => setCampos(e.campos), [e.campos]);
  const salvar = async () => {
    setSalvando(true);
    try {
      await salvarContasAdsFn({ data: campos });
      toast.success("Contas salvas");
      aoMudar();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSalvando(false);
    }
  };
  const campo = (k: keyof typeof campos, rotulo: string, ph: string, ajuda?: string) => (
    <label className="block text-sm font-semibold text-zinc-700">
      {rotulo}
      <Input
        value={campos[k]}
        onChange={(ev) => setCampos((c) => ({ ...c, [k]: ev.target.value }))}
        placeholder={ph}
        className="mt-1 font-mono text-sm"
        autoComplete="off"
      />
      {ajuda && <span className="mt-0.5 block text-xs font-normal text-zinc-500">{ajuda}</span>}
    </label>
  );
  const Selo = ({
    pronto,
    erro,
    ultima,
    conta,
  }: {
    pronto: boolean;
    erro: string | null;
    ultima: string | null;
    conta: { nome: string; moeda: string } | null;
  }) =>
    erro ? (
      <p className="flex items-start gap-1.5 text-sm font-semibold text-red-600">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {erro}
      </p>
    ) : pronto ? (
      <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
        <CheckCircle2 className="h-4 w-4" />{" "}
        {conta ? `${conta.nome} · ${conta.moeda}` : "Configurado"}
        {ultima && (
          <span className="font-normal text-zinc-500">
            · atualizado {new Date(ultima).toLocaleString("pt-BR")}
          </span>
        )}
      </p>
    ) : (
      <p className="text-sm text-amber-700">Falta configurar</p>
    );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5">
        <h2 className="font-extrabold text-zinc-900">Google Ads</h2>
        <Selo
          pronto={e.google.pronto}
          erro={e.google.erro}
          ultima={e.google.ultimaSync}
          conta={e.google.conta}
        />
        <div className="mt-3 space-y-3">
          <ol className="list-decimal space-y-1 pl-5 text-xs text-zinc-600">
            <li>
              Crie uma <b>conta de gerente (MCC)</b> em ads.google.com/home/tools/manager-accounts e
              vincule a conta da AGRO PARTS a ela.
            </li>
            <li>
              Na MCC: Ferramentas → <b>Centro de API</b> → copie o <b>token de desenvolvedor</b>. Se
              aparecer “Acesso de teste”, peça o acesso <b>Explorador</b> (é automático/rápido).
            </li>
            <li>Preencha abaixo e salve; depois clique em “Conectar conta Google”.</li>
          </ol>
          {campo(
            "mkt_gads_customer_id",
            "ID da conta do Google Ads",
            "123-456-7890",
            "No topo do Google Ads, ao lado do nome da conta.",
          )}
          {campo(
            "mkt_gads_login_customer_id",
            "ID da conta de gerente (MCC)",
            "987-654-3210",
            "Opcional se a conta não for gerenciada por uma MCC.",
          )}
          {campo("mkt_gads_dev_token", "Token de desenvolvedor", "cole aqui (fica só no servidor)")}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={salvar} disabled={salvando}>
              Salvar
            </Button>
            {e.google.conectado ? (
              <>
                <span className="self-center text-xs text-zinc-500">
                  Conectado: {e.google.email}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-1 text-zinc-500"
                  onClick={async () => {
                    if (!confirm("Desconectar a conta Google do Google Ads?")) return;
                    await desconectarGoogleAdsFn();
                    aoMudar();
                  }}
                >
                  <Unplug className="h-4 w-4" /> Desconectar
                </Button>
              </>
            ) : (
              <a href="/api/admin/google/conectar?para=ads">
                <Button size="sm" variant="outline" className="gap-1.5">
                  <Link2 className="h-4 w-4" /> Conectar conta Google
                </Button>
              </a>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-extrabold text-zinc-900">Meta (Facebook / Instagram)</h2>
        <Selo
          pronto={e.meta.pronto}
          erro={e.meta.erro}
          ultima={e.meta.ultimaSync}
          conta={e.meta.conta}
        />
        <div className="mt-3 space-y-3">
          <ol className="list-decimal space-y-1 pl-5 text-xs text-zinc-600">
            <li>
              business.facebook.com → Configurações do negócio → <b>Usuários do sistema</b> → crie
              um (Admin) e dê acesso à conta de anúncios.
            </li>
            <li>
              “Gerar token” → marque <b>ads_read</b> e <b>ads_management</b> (para pausar e mudar
              orçamento) → validade “Nunca”.
            </li>
            <li>Cole abaixo. O token fica só no servidor; nunca mande por chat.</li>
          </ol>
          {campo(
            "mkt_meta_ad_account",
            "Contas de anúncios",
            "act_1234567890, act_9876543210",
            "Gerenciador de Anúncios → ID da conta. Mais de uma (ex.: a do Facebook e a que o app do Instagram criou ao impulsionar)? Separe por vírgula; o painel soma todas. A primeira é a principal.",
          )}
          {campo(
            "mkt_meta_ads_token",
            "Token do usuário do sistema",
            "cole aqui (fica só no servidor)",
          )}
          <Button size="sm" onClick={salvar} disabled={salvando}>
            Salvar
          </Button>
        </div>
      </Card>
    </div>
  );
}

// Chips compactos de status (no topo da página; clicam para abrir o modal de configuração)
function ChipsStatus({
  e,
  onConfig,
}: {
  e: Awaited<ReturnType<typeof estadoAdsFn>>;
  onConfig: () => void;
}) {
  const chip = (
    nome: string,
    cor: string,
    g: { pronto: boolean; erro: string | null; conta: { nome: string; moeda: string } | null },
  ) => {
    const texto = g.erro
      ? "erro de conexão"
      : g.pronto
        ? g.conta
          ? `${g.conta.nome} · ${g.conta.moeda}`
          : "conectado"
        : "falta configurar";
    const classe = g.erro
      ? "bg-red-50 text-red-700"
      : g.pronto
        ? "bg-emerald-50 text-emerald-700"
        : "bg-amber-50 text-amber-700";
    return (
      <button
        onClick={onConfig}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
          classe,
        )}
        title="Abrir configuração das contas"
      >
        <span className="inline-block h-2 w-2 rounded-full" style={{ background: cor }} />
        {nome}: {texto}
      </button>
    );
  };
  return (
    <div className="flex flex-wrap gap-2">
      {chip("Google Ads", COR.GOOGLE, e.google)}
      {chip("Meta", COR.META, e.meta)}
    </div>
  );
}

// ---------------------------------------------------------------- Painel
type Rel = Awaited<ReturnType<typeof relatorioAdsFn>>;

function Delta({ a, b, inverso }: { a: number | null; b: number | null; inverso?: boolean }) {
  if (a == null || b == null || b === 0) return null;
  const d = (a - b) / b;
  const bom = inverso ? d < 0 : d > 0;
  return (
    <span className={cn("text-xs font-bold", bom ? "text-emerald-600" : "text-red-600")}>
      {d > 0 ? "▲" : "▼"} {Math.abs(Math.round(d * 100))}% vs período anterior
    </span>
  );
}

function Painel({ r, aoMudar, dias }: { r: Rel; aoMudar: () => void; dias: number }) {
  const t = r.totais;
  const kpis = [
    {
      rotulo: "Investido",
      valor: uyu(t.gastoUYU),
      delta: <Delta a={t.gastoUYU} b={r.anterior.gastoUYU} />,
      cor: "text-zinc-900",
    },
    {
      rotulo: "Impressões",
      valor: n(t.impressoes),
      extra: `CTR ${t.impressoes ? ((t.cliques / t.impressoes) * 100).toFixed(1) + "%" : "—"}`,
      cor: "text-zinc-700",
    },
    {
      rotulo: "Cliques",
      valor: n(t.cliques),
      extra: `CPC ${uyu(div(t.gastoUYU, t.cliques))}`,
      delta: <Delta a={t.cliques} b={r.anterior.cliques} />,
      cor: "text-sky-700",
    },
    {
      rotulo: "Pedidos no WhatsApp (site)",
      valor: n(t.leadsSite),
      extra: `custo por pedido ${uyu(div(t.gastoUYU, t.leadsSite))}`,
      cor: "text-emerald-700",
    },
    {
      rotulo: "Leads contados pelas plataformas",
      valor: n(t.leadsPlataforma),
      extra: `custo por lead ${uyu(div(t.gastoUYU, t.leadsPlataforma))}`,
      delta: <Delta a={t.leadsPlataforma} b={r.anterior.leadsPlataforma} />,
      cor: "text-violet-700",
    },
    {
      rotulo: "Vendas fechadas (site)",
      valor: n(t.vendasSite),
      extra: `custo por venda ${uyu(div(t.gastoUYU, t.vendasSite))}`,
      cor: "text-emerald-700",
    },
    {
      rotulo: "Receita das vendas",
      valor: uyu(t.receitaSite),
      extra: `retorno (ROAS) ${t.gastoUYU ? `${(t.receitaSite / t.gastoUYU).toFixed(1)}×` : "—"}`,
      cor: "text-amber-700",
    },
  ];
  return (
    <>
      <AlertaDesperdicio campanhas={r.campanhas} />
      <p className="text-xs text-zinc-500">
        {dataBR(r.periodo.ini)} a {dataBR(r.periodo.fim)} · valores em $U pela cotação do dia
        {Object.entries(r.taxas)
          .filter(([m]) => m !== "UYU")
          .map(([m, v]) => ` · 1 ${m} = $U ${v ? Number(v).toFixed(2) : "?"}`)
          .join("")}
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((k) => (
          <Card key={k.rotulo} className="p-4">
            <p className="text-xs font-semibold uppercase text-zinc-500">{k.rotulo}</p>
            <p className={cn("text-3xl font-black", k.cor)}>{k.valor}</p>
            {k.extra && <p className="text-xs text-zinc-500">{k.extra}</p>}
            {k.delta}
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <Card className="p-4">
          <h2 className="mb-2 font-bold text-zinc-900">Investimento por dia ($U)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={r.serie}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="dia" tickFormatter={dataBR} fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip
                  labelFormatter={(d) => dataBR(String(d))}
                  formatter={(v: any, nome: string) => [uyu(Number(v)), nome]}
                />
                <Legend />
                <Bar dataKey="GOOGLE" name="Google Ads" stackId="a" fill={COR.GOOGLE} />
                <Bar dataKey="META" name="Meta" stackId="a" fill={COR.META} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4">
          <h2 className="mb-2 font-bold text-zinc-900">Por plataforma</h2>
          {r.porPlataforma.map((p) => (
            <div key={p.plataforma} className="border-b py-2 text-sm last:border-0">
              <p className="font-bold" style={{ color: COR[p.plataforma] }}>
                {NOME[p.plataforma]}
              </p>
              <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-zinc-600">
                <span>Investido</span>
                <b className="text-right">{uyu(p.gastoUYU)}</b>
                <span>Impressões</span>
                <b className="text-right">{n(p.impressoes)}</b>
                <span>Cliques · CTR</span>
                <b className="text-right">
                  {n(p.cliques)} ·{" "}
                  {p.impressoes ? `${((p.cliques / p.impressoes) * 100).toFixed(1)}%` : "—"}
                </b>
                <span>Leads (plat.) · custo</span>
                <b className="text-right">
                  {n(p.leadsPlataforma)} · {uyu(div(p.gastoUYU, p.leadsPlataforma))}
                </b>
                <span>Pedidos WhatsApp · custo</span>
                <b className="text-right">
                  {n(p.leadsSite)} · {uyu(div(p.gastoUYU, p.leadsSite))}
                </b>
                <span>Vendas / receita</span>
                <b className="text-right">
                  {n(p.vendasSite)} / {uyu(p.receitaSite)}
                </b>
              </div>
            </div>
          ))}
        </Card>
      </div>

      <Ranking campanhas={r.campanhas} />
      <Dashboard dias={dias} />
      <Automacao />
      <Campanhas r={r} aoMudar={aoMudar} dias={dias} />
      <Utm soltas={r.utmSoltas} />
      <Historico acoes={r.acoes} />
    </>
  );
}

// ---------------------------------------------------------------- Ranking de eficiência
function Ranking({ campanhas }: { campanhas: Rel["campanhas"] }) {
  const ativas = campanhas.filter((c) => (c.gastoUYU ?? c.gasto) > 0);
  const conv = (c: Rel["campanhas"][number]) => c.leadsSite + c.vendasSite + c.leadsPlataforma;
  const custoLead = (c: Rel["campanhas"][number]) =>
    conv(c) > 0 && c.gastoUYU != null ? c.gastoUYU / conv(c) : null;
  const melhores = ativas
    .filter((c) => custoLead(c) != null)
    .sort((a, b) => custoLead(a)! - custoLead(b)!)
    .slice(0, 5);
  const semResultado = ativas
    .filter((c) => conv(c) === 0)
    .sort((a, b) => (b.gastoUYU ?? 0) - (a.gastoUYU ?? 0))
    .slice(0, 5);
  if (!ativas.length) return null;
  const Nome = ({ c }: { c: Rel["campanhas"][number] }) => (
    <span className="flex min-w-0 items-center gap-1.5">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: COR[c.plataforma] }} />
      <span className="truncate">{c.nome}</span>
    </span>
  );
  return (
    <Card className="p-4">
      <h2 className="font-bold text-zinc-900">Ranking de eficiência</h2>
      <p className="text-xs text-zinc-500">
        “Converteu” = pedido no WhatsApp, venda fechada ou lead contado pela plataforma. Período
        selecionado acima.
      </p>
      <div className="mt-3 grid gap-5 md:grid-cols-2">
        <div>
          <h3 className="mb-1 text-sm font-bold text-emerald-700">Melhor custo por lead</h3>
          <div className="space-y-1 text-sm">
            {melhores.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-2">
                <Nome c={c} />
                <b className="shrink-0 text-emerald-700">
                  {uyu(custoLead(c))}
                  <span className="font-normal text-zinc-400"> · {n(conv(c))} conv</span>
                </b>
              </div>
            ))}
            {!melhores.length && (
              <p className="text-xs text-zinc-400">Nenhuma campanha com conversão no período.</p>
            )}
          </div>
        </div>
        <div>
          <h3 className="mb-1 text-sm font-bold text-red-600">Gastou e não converteu</h3>
          <div className="space-y-1 text-sm">
            {semResultado.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-2">
                <Nome c={c} />
                <b className="shrink-0 text-red-600">{uyu(c.gastoUYU)}</b>
              </div>
            ))}
            {!semResultado.length && (
              <p className="text-xs text-emerald-700">
                Toda campanha com gasto teve pelo menos uma conversão. 👏
              </p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------- Dashboard (recortes)
type Fatia = {
  chave: string;
  rotulo: string;
  impressoes: number;
  cliques: number;
  conversoes: number;
  gastoUYU: number | null;
};
function Fatias({
  titulo,
  dica,
  itens,
  max,
}: {
  titulo: string;
  dica: string;
  itens: Fatia[];
  max?: number;
}) {
  const lista = itens.slice(0, max ?? 12);
  const maxG = Math.max(1, ...lista.map((i) => i.gastoUYU ?? 0));
  return (
    <div className="rounded-lg border border-zinc-100 p-3">
      <h3 className="text-sm font-bold text-zinc-900">{titulo}</h3>
      <p className="text-xs text-zinc-400">{dica}</p>
      <div className="mt-2 space-y-1.5">
        {lista.map((i) => (
          <div key={i.chave} className="text-xs">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate font-semibold text-zinc-700">{i.rotulo}</span>
              <span className="shrink-0 text-zinc-500">
                {uyu(i.gastoUYU)} · {n(i.cliques)} cliq
                {i.conversoes ? ` · ${n(i.conversoes)} conv` : ""}
              </span>
            </div>
            <div className="mt-0.5 h-1.5 overflow-hidden rounded bg-zinc-100">
              <div
                className="h-full rounded bg-primary"
                style={{ width: `${Math.round(((i.gastoUYU ?? 0) / maxG) * 100)}%` }}
              />
            </div>
          </div>
        ))}
        {!lista.length && <p className="text-xs text-zinc-400">Sem dados no período.</p>}
      </div>
    </div>
  );
}

function Dashboard({ dias }: { dias: number }) {
  const q = useQuery({
    queryKey: ["ads-dash", dias],
    queryFn: () => dashboardAdsFn({ data: { dias } }),
    refetchInterval: 300_000,
  });
  const d = q.data;
  return (
    <Card className="p-4">
      <h2 className="font-bold text-zinc-900">Análises · dispositivo, local, horário e dia</h2>
      {q.isLoading ? (
        <p className="mt-2 flex items-center gap-2 text-sm text-zinc-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Consultando as plataformas…
        </p>
      ) : !d ? (
        <p className="mt-2 text-sm text-zinc-500">Sem dados para o período.</p>
      ) : (
        <>
          <p className="text-xs text-zinc-500">
            Fontes:{" "}
            {[d.fontes.google && "Google", d.fontes.meta && "Meta"].filter(Boolean).join(" + ") ||
              "—"}{" "}
            · valores em $U, ao vivo das plataformas
          </p>
          {d.erro && <p className="mt-1 text-xs text-amber-700">{d.erro}</p>}
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <Fatias
              titulo="Por dispositivo"
              dica="Onde as pessoas veem e clicam."
              itens={d.dispositivos}
            />
            <Fatias
              titulo="Por local"
              dica="Cidades (Google) e regiões (Meta) com mais investimento."
              itens={d.locais}
            />
            <Fatias
              titulo="Por horário"
              dica="Hora do dia (fuso da conta)."
              itens={d.horas}
              max={24}
            />
            <Fatias
              titulo="Por dia da semana"
              dica="Só Google (o Meta não fornece)."
              itens={d.diasSemana}
              max={7}
            />
          </div>
        </>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------- Alerta de desperdício
function AlertaDesperdicio({ campanhas }: { campanhas: Rel["campanhas"] }) {
  const conv = (c: Rel["campanhas"][number]) => c.leadsSite + c.vendasSite + c.leadsPlataforma;
  const ruins = campanhas.filter(
    (c) => (c.gastoUYU ?? 0) > 0 && conv(c) === 0 && c.status !== "REMOVIDA",
  );
  const total = ruins.reduce((t, c) => t + (c.gastoUYU ?? 0), 0);
  if (!ruins.length || total < 1) return null;
  return (
    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
      <div>
        <b>
          {ruins.length} campanha(s) gastaram $U {Math.round(total).toLocaleString("es-UY")} sem
          nenhuma conversão
        </b>{" "}
        no período. Veja o <b>ranking de eficiência</b> abaixo — vale pausar, revisar a segmentação,
        ou ligar a regra automática de negativar termos ruins em <b>Automação</b>.
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Automação (regras)
type Regras = Awaited<ReturnType<typeof regrasAdsFn>>;
function Automacao() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["ads-regras"], queryFn: () => regrasAdsFn() });
  const [r, setR] = useState<Regras | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [rodando, setRodando] = useState(false);
  useEffect(() => {
    if (q.data && !r) setR(q.data);
  }, [q.data, r]);

  const salvar = async () => {
    if (!r) return;
    setSalvando(true);
    try {
      await salvarRegrasAdsFn({ data: r });
      toast.success("Regras salvas");
      qc.invalidateQueries({ queryKey: ["ads-regras"] });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSalvando(false);
    }
  };
  const aplicar = async () => {
    setRodando(true);
    try {
      const res = await aplicarRegrasAdsFn();
      if ("pulado" in res && res.pulado) toast(`Nada aplicado: ${res.motivo}`);
      else
        toast.success(
          res.acoes?.length
            ? `${res.acoes.length} ação(ões): ${res.acoes.join("; ")}`
            : "Nada a fazer agora",
        );
      qc.invalidateQueries({ queryKey: ["ads-rel"] });
      qc.invalidateQueries({ queryKey: ["ads-regras"] });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setRodando(false);
    }
  };

  const num = (campo: keyof Regras, valor: string) =>
    r && setR({ ...r, [campo]: Number(valor) } as Regras);
  const numInput = "w-20 rounded-md border border-zinc-300 p-1 text-sm";

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-zinc-900">Automação (regras do Google)</h2>
        {r?.ultima && (
          <span className="text-xs text-zinc-400">
            última: {new Date(r.ultima).toLocaleString("pt-BR")}
          </span>
        )}
      </div>
      <p className="text-xs text-zinc-500">
        Rodam sozinhas no máximo 1×/dia. Começam desligadas; tudo fica no histórico.
      </p>

      {!r ? (
        <p className="mt-2 flex items-center gap-2 text-sm text-zinc-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Carregando…
        </p>
      ) : (
        <div className="mt-3 space-y-4">
          <div className="rounded-lg border border-zinc-100 p-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-zinc-800">
              <input
                type="checkbox"
                checked={r.negativarAtivo}
                onChange={(e) => setR({ ...r, negativarAtivo: e.target.checked })}
              />
              Negativar termos que gastaram sem converter
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
              Gasto maior que R${" "}
              <input
                type="number"
                value={r.negativarLimite}
                onChange={(e) => num("negativarLimite", e.target.value)}
                className={numInput}
              />
              sem conversão, olhando os últimos{" "}
              <select
                value={r.negativarDias}
                onChange={(e) => num("negativarDias", e.target.value)}
                className="rounded-md border border-zinc-300 p-1 text-sm"
              >
                {[7, 14, 30, 90].map((d) => (
                  <option key={d} value={d}>
                    {d} dias
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-100 p-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-zinc-800">
              <input
                type="checkbox"
                checked={r.orcamentoAtivo}
                onChange={(e) => setR({ ...r, orcamentoAtivo: e.target.checked })}
              />
              Subir o orçamento da campanha com melhor custo por lead
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
              Quando o custo/lead for ≤ R${" "}
              <input
                type="number"
                value={r.orcamentoAlvo}
                onChange={(e) => num("orcamentoAlvo", e.target.value)}
                className={numInput}
              />
              , aumentar{" "}
              <input
                type="number"
                value={r.orcamentoPasso}
                onChange={(e) => num("orcamentoPasso", e.target.value)}
                className="w-16 rounded-md border border-zinc-300 p-1 text-sm"
              />
              % até o teto de R${" "}
              <input
                type="number"
                value={r.orcamentoTeto}
                onChange={(e) => num("orcamentoTeto", e.target.value)}
                className={numInput}
              />
              /dia
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button variant="outline" size="sm" onClick={aplicar} disabled={rodando}>
              {rodando ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Aplicar agora
            </Button>
            <Button size="sm" onClick={salvar} disabled={salvando}>
              Salvar regras
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------- Criar campanha (Google + Meta)
function ModalCriar({
  estado,
  onClose,
  aoCriar,
}: {
  estado: Awaited<ReturnType<typeof estadoAdsFn>>;
  onClose: () => void;
  aoCriar: () => void;
}) {
  const [plataforma, setPlataforma] = useState<"GOOGLE" | "META">(
    estado.google.pronto ? "GOOGLE" : "META",
  );
  const [foco, setFoco] = useState("");
  const sug = useQuery({
    queryKey: ["ads-sugestoes", foco],
    queryFn: () => sugestoesCampanhaFn({ data: { categoria: foco } }),
    enabled: estado.google.pronto,
  });
  const paginas = useQuery({
    queryKey: ["ads-paginas-meta"],
    queryFn: () => paginasMetaFn(),
    enabled: plataforma === "META" && estado.meta.pronto,
  });
  const [nome, setNome] = useState("");
  const [url, setUrl] = useState("https://agropartsuy.com/");
  const [orc, setOrc] = useState("35");
  const [lance, setLance] = useState<"manual" | "cliques">("manual");
  const [cpc, setCpc] = useState("2");
  const [cidades, setCidades] = useState("");
  const [corresp, setCorresp] = useState("Frase");
  const [palavras, setPalavras] = useState("");
  const [titulos, setTitulos] = useState("");
  const [descricoes, setDescricoes] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [focoAplicado, setFocoAplicado] = useState<string | null>(null);
  // Campos do Meta
  const [pageId, setPageId] = useState("");
  const [mensagem, setMensagem] = useState("Repuestos agrícolas con envío a todo Uruguay.");
  const [tituloMeta, setTituloMeta] = useState("Repuestos Agrícolas");
  const [descMeta, setDescMeta] = useState("Mejor precio y atención por WhatsApp.");
  const [imagem, setImagem] = useState("");

  // Preenche (ou re-preenche ao trocar a categoria foco) com as sugestões do catálogo.
  useEffect(() => {
    if (!sug.data) return;
    const f = sug.data.foco ?? "";
    if (f === focoAplicado) return; // mesma categoria: não sobrescreve edições manuais
    setPalavras(sug.data.keywords.join("\n"));
    setTitulos(sug.data.titulos.join("\n"));
    setDescricoes(sug.data.descricoes.join("\n"));
    setUrl((u) => u || sug.data.url);
    if (f) setNome((nm) => (nm.trim() ? nm : `Repuestos ${f}`));
    setFocoAplicado(f);
  }, [sug.data, focoAplicado]);

  const linhas = (s: string) =>
    s
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
  const listaTitulos = linhas(titulos);
  const listaDesc = linhas(descricoes);
  const listaPalavras = linhas(palavras);
  const tLongos = listaTitulos.filter((t) => t.length > 30).length;
  const dLongos = listaDesc.filter((d) => d.length > 90).length;

  const publicar = async () => {
    if (nome.trim().length < 3) return toast.error("Dê um nome à campanha.");
    if (!(Number(orc) > 0)) return toast.error("Informe o orçamento diário.");
    if (listaPalavras.length < 1) return toast.error("Adicione ao menos uma palavra-chave.");
    if (listaTitulos.length < 3) return toast.error("Mínimo de 3 títulos (até 30 caracteres).");
    if (listaDesc.length < 2) return toast.error("Mínimo de 2 descrições (até 90 caracteres).");
    if (tLongos || dLongos) return toast.error("Há títulos/descrições acima do limite.");
    setEnviando(true);
    try {
      await criarCampanhaFn({
        data: {
          plataforma: "GOOGLE",
          nome,
          orcamentoDiario: Number(orc),
          lance,
          cpcMax: lance === "manual" ? Number(cpc) : null,
          cidades: cidades
            .split(/[\n,;]+/)
            .map((x) => x.trim())
            .filter(Boolean),
          palavras: listaPalavras,
          correspondencia: corresp,
          titulos: listaTitulos,
          descricoes: listaDesc,
          url,
        },
      });
      toast.success("Campanha criada — ela entra PAUSADA. Revise e ative quando quiser.");
      aoCriar();
      onClose();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setEnviando(false);
    }
  };

  const publicarMeta = async () => {
    if (nome.trim().length < 3) return toast.error("Dê um nome à campanha.");
    if (!(Number(orc) > 0)) return toast.error("Informe o orçamento diário.");
    if (!pageId) return toast.error("Escolha a Página do Facebook.");
    if (!tituloMeta.trim() || !mensagem.trim())
      return toast.error("Preencha o título e a mensagem.");
    setEnviando(true);
    try {
      await criarCampanhaMetaFn({
        data: {
          nome,
          pageId,
          orcamentoDiario: Number(orc),
          url,
          mensagem,
          titulo: tituloMeta,
          descricao: descMeta,
          imagem,
        },
      });
      toast.success("Campanha criada no Meta — entra PAUSADA. Revise e ative quando quiser.");
      aoCriar();
      onClose();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setEnviando(false);
    }
  };

  const Rotulo = ({ children }: { children: ReactNode }) => (
    <span className="block text-sm font-semibold text-zinc-700">{children}</span>
  );
  const areaCls =
    "mt-1 w-full rounded-md border border-zinc-300 p-2 text-sm focus:border-primary focus:outline-none";
  const abaCls = (ativo: boolean) =>
    cn(
      "rounded-full px-3 py-1.5 text-sm font-semibold",
      ativo ? "bg-primary text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200",
    );

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> Criar campanha
          </DialogTitle>
          <DialogDescription>
            A campanha entra <b>pausada</b> para você revisar antes de gastar.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2">
          {estado.google.pronto && (
            <button
              className={abaCls(plataforma === "GOOGLE")}
              onClick={() => setPlataforma("GOOGLE")}
            >
              Google · Busca
            </button>
          )}
          {estado.meta.pronto && (
            <button className={abaCls(plataforma === "META")} onClick={() => setPlataforma("META")}>
              Meta · Tráfego
            </button>
          )}
        </div>

        {plataforma === "META" ? (
          <div className="mt-3 space-y-3">
            {!estado.meta.pronto ? (
              <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800">
                O Meta não está conectado. Abra <b>Configurar contas</b> e cole o token do Meta
                primeiro.
              </p>
            ) : (
              <>
                <label className="block">
                  <Rotulo>Nome da campanha</Rotulo>
                  <Input
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex.: Tráfego site - Uruguai"
                    className="mt-1"
                  />
                </label>
                <label className="block">
                  <Rotulo>Página do Facebook</Rotulo>
                  {paginas.isLoading ? (
                    <p className="text-xs text-zinc-500">Carregando páginas…</p>
                  ) : paginas.data?.length ? (
                    <select
                      value={pageId}
                      onChange={(e) => setPageId(e.target.value)}
                      className="mt-1 w-full rounded-md border border-zinc-300 p-2 text-sm"
                    >
                      <option value="">Escolha…</option>
                      {paginas.data.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nome}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      value={pageId}
                      onChange={(e) => setPageId(e.target.value)}
                      placeholder="ID da Página (o token não listou nenhuma)"
                      className="mt-1"
                    />
                  )}
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <Rotulo>Orçamento diário (R$)</Rotulo>
                    <Input
                      type="number"
                      value={orc}
                      onChange={(e) => setOrc(e.target.value)}
                      className="mt-1"
                    />
                  </label>
                  <label className="block">
                    <Rotulo>Link de destino</Rotulo>
                    <Input value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1" />
                  </label>
                </div>
                <label className="block">
                  <Rotulo>Título do anúncio</Rotulo>
                  <Input
                    value={tituloMeta}
                    onChange={(e) => setTituloMeta(e.target.value)}
                    className="mt-1"
                  />
                </label>
                <label className="block">
                  <Rotulo>Mensagem (texto principal)</Rotulo>
                  <textarea
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    rows={3}
                    className={areaCls}
                  />
                </label>
                <label className="block">
                  <Rotulo>Descrição (opcional)</Rotulo>
                  <Input
                    value={descMeta}
                    onChange={(e) => setDescMeta(e.target.value)}
                    className="mt-1"
                  />
                </label>
                <label className="block">
                  <Rotulo>Imagem (URL, opcional)</Rotulo>
                  <Input
                    value={imagem}
                    onChange={(e) => setImagem(e.target.value)}
                    placeholder="https://agropartsuy.com/…/foto.jpg"
                    className="mt-1"
                  />
                </label>
                <div className="flex items-center justify-end gap-2 border-t pt-3">
                  <Button variant="ghost" onClick={onClose} disabled={enviando}>
                    Cancelar
                  </Button>
                  <Button className="gap-1.5" onClick={publicarMeta} disabled={enviando}>
                    {enviando ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    Criar (pausada)
                  </Button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            <label className="block rounded-md bg-primary/5 p-2">
              <Rotulo>Focar numa categoria do catálogo (opcional)</Rotulo>
              <span className="text-xs text-zinc-500">
                Escolha e o assistente gera palavras e textos focados nela.
              </span>
              <select
                value={foco}
                onChange={(e) => {
                  setFoco(e.target.value);
                  setFocoAplicado(null);
                }}
                className="mt-1 w-full rounded-md border border-zinc-300 p-2 text-sm"
              >
                <option value="">Geral (toda a loja)</option>
                {(sug.data?.categorias ?? []).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <Rotulo>Nome da campanha</Rotulo>
              <Input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Repuestos Uruguay - Busca 2"
                className="mt-1"
              />
            </label>

            <label className="block">
              <Rotulo>Página de destino (URL final)</Rotulo>
              <Input value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1" />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <Rotulo>Orçamento diário (R$)</Rotulo>
                <Input
                  type="number"
                  value={orc}
                  onChange={(e) => setOrc(e.target.value)}
                  className="mt-1"
                />
              </label>
              <div>
                <Rotulo>Estratégia de lance</Rotulo>
                <div className="mt-1 flex gap-2">
                  <select
                    value={lance}
                    onChange={(e) => setLance(e.target.value as "manual" | "cliques")}
                    className="flex-1 rounded-md border border-zinc-300 p-2 text-sm"
                  >
                    <option value="manual">CPC manual</option>
                    <option value="cliques">Maximizar cliques</option>
                  </select>
                  {lance === "manual" && (
                    <Input
                      type="number"
                      value={cpc}
                      onChange={(e) => setCpc(e.target.value)}
                      className="w-24"
                      placeholder="CPC máx"
                    />
                  )}
                </div>
              </div>
            </div>

            <label className="block">
              <Rotulo>Localização</Rotulo>
              <span className="text-xs text-zinc-500">
                Vazio = todo o Uruguai. Ou liste cidades (uma por linha ou separadas por vírgula).
              </span>
              <textarea
                value={cidades}
                onChange={(e) => setCidades(e.target.value)}
                rows={2}
                placeholder="Montevideo, Canelones, Salto…"
                className={areaCls}
              />
            </label>

            <div>
              <div className="flex items-center justify-between">
                <Rotulo>Palavras-chave ({listaPalavras.length})</Rotulo>
                <select
                  value={corresp}
                  onChange={(e) => setCorresp(e.target.value)}
                  className="rounded-md border border-zinc-300 p-1 text-xs"
                >
                  <option value="Ampla">Ampla</option>
                  <option value="Frase">Frase</option>
                  <option value="Exata">Exata</option>
                </select>
              </div>
              <textarea
                value={palavras}
                onChange={(e) => setPalavras(e.target.value)}
                rows={6}
                className={areaCls}
                placeholder="uma palavra-chave por linha"
              />
            </div>

            <label className="block">
              <Rotulo>
                Títulos do anúncio ({listaTitulos.length}/15){" "}
                {tLongos > 0 && <span className="text-red-600">· {tLongos} acima de 30</span>}
              </Rotulo>
              <span className="text-xs text-zinc-500">Até 30 caracteres cada · mínimo 3.</span>
              <textarea
                value={titulos}
                onChange={(e) => setTitulos(e.target.value)}
                rows={6}
                className={areaCls}
                placeholder="um título por linha"
              />
            </label>

            <label className="block">
              <Rotulo>
                Descrições ({listaDesc.length}/4){" "}
                {dLongos > 0 && <span className="text-red-600">· {dLongos} acima de 90</span>}
              </Rotulo>
              <span className="text-xs text-zinc-500">Até 90 caracteres cada · mínimo 2.</span>
              <textarea
                value={descricoes}
                onChange={(e) => setDescricoes(e.target.value)}
                rows={4}
                className={areaCls}
                placeholder="uma descrição por linha"
              />
            </label>

            <div className="flex items-center justify-end gap-2 border-t pt-3">
              <Button variant="ghost" onClick={onClose} disabled={enviando}>
                Cancelar
              </Button>
              <Button className="gap-1.5" onClick={publicar} disabled={enviando}>
                {enviando ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Criar (pausada)
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Campanhas({ r, aoMudar, dias }: { r: Rel; aoMudar: () => void; dias: number }) {
  const [filtro, setFiltro] = useState<"" | "GOOGLE" | "META">("");
  const [editando, setEditando] = useState<string | null>(null);
  const [valor, setValor] = useState("");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [detalhe, setDetalhe] = useState<Rel["campanhas"][number] | null>(null);
  const lista = r.campanhas.filter((c) => !filtro || c.plataforma === filtro);

  const status = async (c: Rel["campanhas"][number]) => {
    const ativar = c.status !== "ATIVA";
    if (
      !confirm(
        `${ativar ? "ATIVAR" : "PAUSAR"} a campanha “${c.nome}” no ${NOME[c.plataforma]}?\n\n${ativar ? "Ela volta a gastar o orçamento diário." : "Os anúncios param de aparecer até você ativar de novo."}`,
      )
    )
      return;
    setOcupado(c.id);
    try {
      await statusCampanhaFn({ data: { plataforma: c.plataforma, id: c.id, ativa: ativar } });
      toast.success(ativar ? "Campanha ativada" : "Campanha pausada");
      aoMudar();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setOcupado(null);
    }
  };

  const orcamento = async (c: Rel["campanhas"][number]) => {
    const v = Number(valor.replace(/\./g, "").replace(",", "."));
    if (!(v > 0)) return toast.error("Valor inválido");
    if (
      !confirm(
        `Mudar o orçamento diário de “${c.nome}”\nde ${moedaFmt(c.orcamentoDiario, c.moeda)} para ${moedaFmt(v, c.moeda)}?${c.compartilhado ? "\n\nAtenção: este orçamento é compartilhado com outras campanhas." : ""}`,
      )
    )
      return;
    setOcupado(c.id);
    const enviar = (confirmarAlto: boolean) =>
      orcamentoCampanhaFn({
        data: { plataforma: c.plataforma, id: c.id, valor: v, confirmarAlto },
      });
    try {
      try {
        await enviar(false);
      } catch (e: any) {
        if (!String(e.message).startsWith("CONFIRMAR:")) throw e;
        if (
          !confirm(
            `${String(e.message).replace("CONFIRMAR: ", "Atenção: ")}\n\nConfirma mesmo assim?`,
          )
        )
          return;
        await enviar(true);
      }
      toast.success("Orçamento atualizado");
      setEditando(null);
      aoMudar();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setOcupado(null);
    }
  };

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-zinc-900">Campanhas ({lista.length})</h2>
        <div className="flex gap-1">
          {(["", "GOOGLE", "META"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold",
                filtro === f ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-700",
              )}
            >
              {f ? NOME[f].split(" ")[0] : "Todas"}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[1100px] text-sm [&_td.text-right]:whitespace-nowrap [&_th]:whitespace-nowrap">
          <thead>
            <tr className="border-b text-left text-xs uppercase text-zinc-500">
              <th className="py-2 pr-2">Campanha</th>
              <th className="pr-2">Situação</th>
              <th className="pr-2 text-right">Orçamento/dia</th>
              <th className="pr-2 text-right">Investido</th>
              <th className="pr-2 text-right">Cliques</th>
              <th className="pr-2 text-right">CPC</th>
              <th className="pr-2 text-right" title="Leads/conversões contados pela plataforma">
                Leads (plat.)
              </th>
              <th
                className="pr-2 text-right"
                title="Pedidos pelo WhatsApp registrados no site com a UTM desta campanha"
              >
                WhatsApp (site)
              </th>
              <th className="pr-2 text-right">Custo/pedido</th>
              <th className="pr-2 text-right">Vendas</th>
              <th className="pr-2 text-right">Receita</th>
              <th className="pr-2 text-right">ROAS</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.plataforma + c.id} className="border-b align-top last:border-0">
                <td className="py-2 pr-2">
                  <span
                    className="mr-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                    style={{ background: COR[c.plataforma] }}
                  >
                    {c.plataforma === "GOOGLE" ? "G" : "META"}
                  </span>
                  <button
                    onClick={() => setDetalhe(c)}
                    className="group text-left font-semibold text-zinc-900 hover:text-primary hover:underline"
                    title="Ver detalhes, anúncios e palavras-chave"
                  >
                    {c.nome}
                    <ChevronRight className="ml-0.5 inline h-3.5 w-3.5 text-zinc-400 group-hover:text-primary" />
                  </button>
                  <span className="block text-[11px] text-zinc-400">
                    ID {c.id}
                    {c.objetivo ? ` · ${c.objetivo}` : ""}
                  </span>
                </td>
                <td className="pr-2">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-bold",
                      c.status === "ATIVA" && "bg-emerald-100 text-emerald-800",
                      c.status === "PAUSADA" && "bg-amber-100 text-amber-800",
                      (c.status === "REMOVIDA" || c.status === "OUTRO") &&
                        "bg-zinc-200 text-zinc-600",
                    )}
                  >
                    {c.status === "ATIVA"
                      ? "Ativa"
                      : c.status === "PAUSADA"
                        ? "Pausada"
                        : c.status === "REMOVIDA"
                          ? "Removida"
                          : "Outro"}
                  </span>
                  {c.status !== "REMOVIDA" && (
                    <button
                      onClick={() => status(c)}
                      disabled={ocupado === c.id}
                      className="ml-1 inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-semibold text-primary hover:bg-primary/10"
                    >
                      {c.status === "ATIVA" ? (
                        <Pause className="h-3 w-3" />
                      ) : (
                        <Play className="h-3 w-3" />
                      )}
                      {c.status === "ATIVA" ? "Pausar" : "Ativar"}
                    </button>
                  )}
                </td>
                <td className="pr-2 text-right">
                  {editando === c.plataforma + c.id ? (
                    <span className="inline-flex items-center gap-1">
                      <Input
                        value={valor}
                        onChange={(e) => setValor(e.target.value)}
                        className="h-7 w-24 text-right"
                        inputMode="decimal"
                        autoFocus
                      />
                      <button
                        onClick={() => orcamento(c)}
                        disabled={ocupado === c.id}
                        className="text-emerald-600"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button onClick={() => setEditando(null)} className="text-zinc-400">
                        <X className="h-4 w-4" />
                      </button>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      {c.orcamentoDiario != null ? (
                        moedaFmt(c.orcamentoDiario, c.moeda)
                      ) : (
                        <span className="text-xs text-zinc-400">nos conjuntos</span>
                      )}
                      {c.orcamentoEditavel && (
                        <button
                          onClick={() => {
                            setEditando(c.plataforma + c.id);
                            setValor(String(c.orcamentoDiario ?? "").replace(".", ","));
                          }}
                          className="text-zinc-400 hover:text-primary"
                          title="Mudar orçamento diário"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </span>
                  )}
                  {c.compartilhado && (
                    <span className="block text-[10px] text-amber-700">compartilhado</span>
                  )}
                </td>
                <td className="pr-2 text-right font-semibold">
                  {uyu(c.gastoUYU)}
                  {c.moeda !== "UYU" && (
                    <span className="block text-[11px] font-normal text-zinc-400">
                      {moedaFmt(c.gasto, c.moeda)}
                    </span>
                  )}
                </td>
                <td className="pr-2 text-right">{n(c.cliques)}</td>
                <td className="pr-2 text-right">{uyu(div(c.gastoUYU, c.cliques))}</td>
                <td className="pr-2 text-right">{n(c.leadsPlataforma)}</td>
                <td className="pr-2 text-right font-semibold text-emerald-700">{n(c.leadsSite)}</td>
                <td className="pr-2 text-right">{uyu(div(c.gastoUYU, c.leadsSite))}</td>
                <td className="pr-2 text-right">{n(c.vendasSite)}</td>
                <td className="pr-2 text-right">{uyu(c.receitaSite)}</td>
                <td className="pr-2 text-right font-bold">
                  {c.gastoUYU ? `${(c.receitaSite / c.gastoUYU).toFixed(1)}×` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        “WhatsApp (site)” e “Vendas” vêm do próprio site, pela UTM da visita: configure as UTMs
        abaixo para cada campanha aparecer aqui. Clique no nome de uma campanha para ver e editar
        grupos, anúncios e palavras-chave.
      </p>
      {detalhe && (
        <ModalCampanha
          alvo={detalhe}
          dias={dias}
          onClose={() => setDetalhe(null)}
          aoMudar={aoMudar}
        />
      )}
    </Card>
  );
}

// ---------------------------------------------------------------- Modal de detalhe
type Alvo = Rel["campanhas"][number];
const pct = (num: number, den: number) => (den > 0 ? `${((num / den) * 100).toFixed(1)}%` : "—");

function Pastilha({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[11px] font-bold",
        status === "ATIVA" && "bg-emerald-100 text-emerald-800",
        status === "PAUSADA" && "bg-amber-100 text-amber-800",
        (status === "REMOVIDA" || status === "OUTRO") && "bg-zinc-200 text-zinc-600",
      )}
    >
      {status === "ATIVA"
        ? "Ativa"
        : status === "PAUSADA"
          ? "Pausada"
          : status === "REMOVIDA"
            ? "Removida"
            : "—"}
    </span>
  );
}

function ModalCampanha({
  alvo,
  dias,
  onClose,
  aoMudar,
}: {
  alvo: Alvo;
  dias: number;
  onClose: () => void;
  aoMudar: () => void;
}) {
  const det = useQuery({
    queryKey: ["ads-detalhe", alvo.plataforma, alvo.id, dias],
    queryFn: () => detalheCampanhaFn({ data: { plataforma: alvo.plataforma, id: alvo.id, dias } }),
  });
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [editKw, setEditKw] = useState<string | null>(null);
  const [vkw, setVkw] = useState("");
  const [neg, setNeg] = useState("");
  const [negCorresp, setNegCorresp] = useState<"Frase" | "Exata" | "Ampla">("Frase");
  const moeda = det.data?.moeda ?? alvo.moeda;
  const fmt = (v: number | null | undefined) => moedaFmt(v, moeda);

  const correr = async (chave: string, fn: () => Promise<unknown>, msg: string) => {
    setOcupado(chave);
    try {
      await fn();
      toast.success(msg);
      await det.refetch();
      aoMudar();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setOcupado(null);
    }
  };
  const alternar = (
    tipo: "GRUPO" | "ANUNCIO" | "KEYWORD",
    grupoId: string,
    itemId: string,
    ativa: boolean,
    rotulo: string,
  ) =>
    correr(
      `${tipo}-${itemId}`,
      () =>
        statusItemAdsFn({
          data: { plataforma: alvo.plataforma, tipo, grupoId, itemId, ativa: !ativa, rotulo },
        }),
      ativa ? "Pausado" : "Ativado",
    );
  const salvarLance = (grupoId: string, itemId: string, rotulo: string) => {
    const v = Number(vkw.replace(/\./g, "").replace(",", "."));
    if (!(v > 0)) return toast.error("Lance inválido");
    correr(
      `KW-${itemId}`,
      () =>
        lanceKeywordAdsFn({
          data: { plataforma: alvo.plataforma, grupoId, itemId, valor: v, rotulo },
        }),
      "Lance atualizado",
    ).then(() => setEditKw(null));
  };
  const negativar = (texto: string, corresp: "Frase" | "Exata" | "Ampla") => {
    if (!texto.trim()) return;
    if (!confirm(`Adicionar “${texto}” como palavra negativa (${corresp}) desta campanha?`)) return;
    correr(
      `NEG-${texto}`,
      () =>
        negativaAdsFn({
          data: { plataforma: alvo.plataforma, campanhaId: alvo.id, texto, corresp },
        }),
      "Palavra negativa adicionada",
    ).then(() => setNeg(""));
  };

  const d = det.data;
  const conta = (arr: unknown[] | undefined) => (arr ? arr.length : 0);
  const Th = ({ children }: { children: ReactNode }) => (
    <th className="pb-1 pr-2 text-right font-semibold">{children}</th>
  );
  const Met = ({
    m,
  }: {
    m: { impressoes: number; cliques: number; custo: number; conversoes: number };
  }) => (
    <>
      <td className="pr-2 text-right">{n(m.impressoes)}</td>
      <td className="pr-2 text-right">{n(m.cliques)}</td>
      <td className="pr-2 text-right">{pct(m.cliques, m.impressoes)}</td>
      <td className="pr-2 text-right">{fmt(m.custo)}</td>
      <td className="pr-2 text-right font-semibold text-violet-700">
        {m.conversoes ? m.conversoes.toFixed(m.conversoes % 1 ? 1 : 0) : "0"}
      </td>
    </>
  );

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[88vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2 pr-6">
            <span
              className="inline-block rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
              style={{ background: COR[alvo.plataforma] }}
            >
              {alvo.plataforma === "GOOGLE" ? "G" : "META"}
            </span>
            {alvo.nome}
            <Pastilha status={alvo.status} />
          </DialogTitle>
          <DialogDescription>
            ID {alvo.id}
            {alvo.objetivo ? ` · ${alvo.objetivo}` : ""} · últimos {dias} dias · valores em {moeda}
            {alvo.plataforma === "GOOGLE" && (
              <>
                {" · "}
                <a
                  href={`https://ads.google.com/aw/adgroups?campaignId=${alvo.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold text-primary"
                >
                  abrir no Google Ads <ExternalLink className="h-3 w-3" />
                </a>
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        {det.isLoading ? (
          <p className="flex items-center gap-2 py-8 text-sm text-zinc-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Carregando os detalhes no Google Ads…
          </p>
        ) : det.isError ? (
          <p className="py-6 text-sm text-red-600">{(det.error as any)?.message}</p>
        ) : d && !d.suportado ? (
          <p className="py-6 text-sm text-zinc-600">
            O detalhamento por grupo, anúncio e palavra-chave está disponível para o{" "}
            <b>Google Ads</b>. Para o Meta, use o Gerenciador de Anúncios (pausar/ativar e orçamento
            da campanha você faz na tabela).
          </p>
        ) : d ? (
          <Tabs defaultValue="grupos" className="mt-1">
            <TabsList className="flex-wrap">
              <TabsTrigger value="grupos">Grupos ({conta(d.grupos)})</TabsTrigger>
              <TabsTrigger value="anuncios">Anúncios ({conta(d.anuncios)})</TabsTrigger>
              <TabsTrigger value="keywords">Palavras-chave ({conta(d.keywords)})</TabsTrigger>
              <TabsTrigger value="termos">Termos de busca ({conta(d.termos)})</TabsTrigger>
              <TabsTrigger value="negativas">Negativas ({conta(d.negativas)})</TabsTrigger>
            </TabsList>

            {/* Grupos */}
            <TabsContent value="grupos" className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b text-xs uppercase text-zinc-500">
                    <th className="pb-1 pr-2 text-left font-semibold">Grupo</th>
                    <th className="pb-1 pr-2 text-left font-semibold">Situação</th>
                    <Th>Impr.</Th>
                    <Th>Cliques</Th>
                    <Th>CTR</Th>
                    <Th>Custo</Th>
                    <Th>Conv.</Th>
                  </tr>
                </thead>
                <tbody>
                  {d.grupos.map((g) => (
                    <tr key={g.id} className="border-b last:border-0">
                      <td className="py-1.5 pr-2 font-semibold text-zinc-800">{g.nome}</td>
                      <td className="pr-2">
                        <TogglePausar
                          status={g.status}
                          carregando={ocupado === `GRUPO-${g.id}`}
                          onClick={() =>
                            alternar("GRUPO", g.id, g.id, g.status === "ATIVA", `Grupo: ${g.nome}`)
                          }
                        />
                      </td>
                      <Met m={g} />
                    </tr>
                  ))}
                  {!d.grupos.length && <LinhaVazia col={7} />}
                </tbody>
              </table>
            </TabsContent>

            {/* Anúncios */}
            <TabsContent value="anuncios" className="space-y-3">
              {d.anuncios.map((a) => (
                <Card key={a.id} className="p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Pastilha status={a.status} />
                      <span className="text-xs text-zinc-500">
                        {a.grupoNome} ·{" "}
                        {a.tipo === "RESPONSIVE_SEARCH_AD" ? "Anúncio de pesquisa" : a.tipo}
                      </span>
                    </div>
                    <TogglePausar
                      status={a.status}
                      carregando={ocupado === `ANUNCIO-${a.id}`}
                      onClick={() =>
                        alternar(
                          "ANUNCIO",
                          a.grupoId,
                          a.id,
                          a.status === "ATIVA",
                          `Anúncio em ${a.grupoNome}`,
                        )
                      }
                    />
                  </div>
                  {a.titulos.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {a.titulos.map((t, i) => (
                        <span
                          key={i}
                          className="rounded bg-sky-50 px-1.5 py-0.5 text-xs text-sky-900"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {a.descricoes.length > 0 && (
                    <p className="mt-1 text-xs text-zinc-600">{a.descricoes.join(" · ")}</p>
                  )}
                  {a.urls[0] && (
                    <a
                      href={a.urls[0]}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-0.5 break-all text-xs text-primary"
                    >
                      {a.urls[0]} <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  )}
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-zinc-600">
                    <span>{n(a.impressoes)} impr.</span>
                    <span>{n(a.cliques)} cliques</span>
                    <span>CTR {pct(a.cliques, a.impressoes)}</span>
                    <span>{fmt(a.custo)}</span>
                    <span className="font-semibold text-violet-700">
                      {a.conversoes ? a.conversoes.toFixed(a.conversoes % 1 ? 1 : 0) : "0"} conv.
                    </span>
                  </div>
                </Card>
              ))}
              {!d.anuncios.length && <p className="py-4 text-sm text-zinc-500">Sem anúncios.</p>}
              <p className="text-xs text-zinc-400">
                Para reescrever títulos e descrições, use “abrir no Google Ads” (a API cria um novo
                anúncio em vez de editar o texto do atual).
              </p>
            </TabsContent>

            {/* Palavras-chave */}
            <TabsContent value="keywords" className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b text-xs uppercase text-zinc-500">
                    <th className="pb-1 pr-2 text-left font-semibold">Palavra-chave</th>
                    <th className="pb-1 pr-2 text-left font-semibold">Situação</th>
                    <Th>Lance máx.</Th>
                    <Th>Impr.</Th>
                    <Th>Cliques</Th>
                    <Th>CTR</Th>
                    <Th>Custo</Th>
                    <Th>Conv.</Th>
                  </tr>
                </thead>
                <tbody>
                  {d.keywords.map((k) => (
                    <tr key={k.id} className="border-b align-top last:border-0">
                      <td className="py-1.5 pr-2">
                        <span className="font-semibold text-zinc-800">{k.texto}</span>
                        <span className="block text-[11px] text-zinc-400">
                          {k.correspondencia} · {k.grupoNome}
                        </span>
                      </td>
                      <td className="pr-2">
                        <TogglePausar
                          status={k.status}
                          carregando={ocupado === `KEYWORD-${k.id}`}
                          onClick={() =>
                            alternar(
                              "KEYWORD",
                              k.grupoId,
                              k.id,
                              k.status === "ATIVA",
                              `Palavra: ${k.texto}`,
                            )
                          }
                        />
                      </td>
                      <td className="pr-2 text-right">
                        {editKw === k.id ? (
                          <span className="inline-flex items-center gap-1">
                            <Input
                              value={vkw}
                              onChange={(e) => setVkw(e.target.value)}
                              className="h-7 w-20 text-right"
                              inputMode="decimal"
                              autoFocus
                            />
                            <button
                              onClick={() => salvarLance(k.grupoId, k.id, `Palavra: ${k.texto}`)}
                              disabled={ocupado === `KW-${k.id}`}
                              className="text-emerald-600"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button onClick={() => setEditKw(null)} className="text-zinc-400">
                              <X className="h-4 w-4" />
                            </button>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            {k.lance != null ? (
                              fmt(k.lance)
                            ) : (
                              <span className="text-zinc-400">auto</span>
                            )}
                            <button
                              onClick={() => {
                                setEditKw(k.id);
                                setVkw(String(k.lance ?? "").replace(".", ","));
                              }}
                              className="text-zinc-400 hover:text-primary"
                              title="Mudar lance máximo de CPC"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        )}
                      </td>
                      <Met m={k} />
                    </tr>
                  ))}
                  {!d.keywords.length && <LinhaVazia col={8} />}
                </tbody>
              </table>
            </TabsContent>

            {/* Termos de busca */}
            <TabsContent value="termos" className="overflow-x-auto">
              <p className="mb-2 text-xs text-zinc-500">
                O que as pessoas realmente digitaram. Clique em <b>negativar</b> para impedir que um
                termo ruim gaste de novo.
              </p>
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b text-xs uppercase text-zinc-500">
                    <th className="pb-1 pr-2 text-left font-semibold">Termo buscado</th>
                    <Th>Impr.</Th>
                    <Th>Cliques</Th>
                    <Th>CTR</Th>
                    <Th>Custo</Th>
                    <Th>Conv.</Th>
                    <th className="pb-1 pr-2" />
                  </tr>
                </thead>
                <tbody>
                  {d.termos.map((tm, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-1.5 pr-2">
                        <span className="text-zinc-800">{tm.termo}</span>
                        {tm.situacao === "ADDED" && (
                          <span className="ml-1 text-[10px] text-emerald-700">(keyword)</span>
                        )}
                        {(tm.situacao === "EXCLUDED" || tm.situacao === "ADDED_EXCLUDED") && (
                          <span className="ml-1 text-[10px] text-zinc-400">(negativada)</span>
                        )}
                      </td>
                      <Met m={tm} />
                      <td className="pr-2 text-right">
                        {tm.situacao !== "EXCLUDED" && tm.situacao !== "ADDED_EXCLUDED" && (
                          <button
                            onClick={() => negativar(tm.termo, "Frase")}
                            disabled={ocupado === `NEG-${tm.termo}`}
                            className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Ban className="h-3 w-3" /> negativar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {!d.termos.length && <LinhaVazia col={7} />}
                </tbody>
              </table>
            </TabsContent>

            {/* Negativas */}
            <TabsContent value="negativas">
              <div className="mb-3 flex flex-wrap items-end gap-2">
                <label className="text-sm font-semibold text-zinc-700">
                  Adicionar palavra negativa
                  <Input
                    value={neg}
                    onChange={(e) => setNeg(e.target.value)}
                    placeholder="ex.: ford ranger"
                    className="mt-1 w-56"
                  />
                </label>
                <select
                  value={negCorresp}
                  onChange={(e) => setNegCorresp(e.target.value as any)}
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                >
                  <option value="Frase">Frase</option>
                  <option value="Exata">Exata</option>
                  <option value="Ampla">Ampla</option>
                </select>
                <Button
                  size="sm"
                  onClick={() => negativar(neg, negCorresp)}
                  disabled={!neg.trim() || ocupado === `NEG-${neg}`}
                >
                  Adicionar
                </Button>
              </div>
              <ul className="space-y-1 text-sm">
                {d.negativas.map((ng) => (
                  <li key={ng.id} className="flex items-center gap-2">
                    <Ban className="h-3.5 w-3.5 text-zinc-400" />
                    <span className="text-zinc-800">{ng.texto}</span>
                    <span className="text-xs text-zinc-400">{ng.correspondencia}</span>
                  </li>
                ))}
                {!d.negativas.length && (
                  <li className="text-zinc-500">Nenhuma palavra negativa na campanha.</li>
                )}
              </ul>
            </TabsContent>
          </Tabs>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function TogglePausar({
  status,
  carregando,
  onClick,
}: {
  status: string;
  carregando: boolean;
  onClick: () => void;
}) {
  const ativa = status === "ATIVA";
  if (status === "REMOVIDA") return <Pastilha status={status} />;
  return (
    <span className="inline-flex items-center gap-1">
      <Pastilha status={status} />
      <button
        onClick={onClick}
        disabled={carregando}
        className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-semibold text-primary hover:bg-primary/10 disabled:opacity-50"
      >
        {carregando ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : ativa ? (
          <Pause className="h-3 w-3" />
        ) : (
          <Play className="h-3 w-3" />
        )}
        {ativa ? "Pausar" : "Ativar"}
      </button>
    </span>
  );
}

function LinhaVazia({ col }: { col: number }) {
  return (
    <tr>
      <td colSpan={col} className="py-4 text-center text-sm text-zinc-500">
        Nada no período.
      </td>
    </tr>
  );
}

function Utm({ soltas }: { soltas: Rel["utmSoltas"] }) {
  const google = "utm_source=google&utm_medium=cpc&utm_campaign={campaignid}";
  const meta = "utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.id}}";
  const copiar = (t: string) =>
    navigator.clipboard.writeText(t).then(() => toast.success("Copiado"));
  return (
    <Card className="p-4">
      <h2 className="font-bold text-zinc-900">
        UTMs: como ligar cada campanha aos pedidos do site
      </h2>
      <div className="mt-2 grid gap-3 text-sm md:grid-cols-2">
        <div className="rounded-xl bg-zinc-50 p-3">
          <p className="font-semibold">
            Google Ads → Conta → Configurações → Opções de URL da conta → “Sufixo do URL final”
          </p>
          <code className="mt-1 block break-all text-xs">{google}</code>
          <button
            onClick={() => copiar(google)}
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary"
          >
            <Copy className="h-3 w-3" /> Copiar
          </button>
        </div>
        <div className="rounded-xl bg-zinc-50 p-3">
          <p className="font-semibold">Meta → cada anúncio → Rastreamento → “Parâmetros de URL”</p>
          <code className="mt-1 block break-all text-xs">{meta}</code>
          <button
            onClick={() => copiar(meta)}
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary"
          >
            <Copy className="h-3 w-3" /> Copiar
          </button>
        </div>
      </div>
      {soltas.length > 0 && (
        <>
          <p className="mt-3 text-sm font-semibold text-amber-800">
            UTMs com visitas/pedidos que não batem com nenhuma campanha (nome ou ID diferente):
          </p>
          <ul className="mt-1 text-sm text-zinc-600">
            {soltas.map((s) => (
              <li key={s.utm}>
                <code>{s.utm}</code> — {s.visitas} visitas, {s.leads} pedidos, {s.vendas} vendas
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

function Historico({ acoes }: { acoes: Rel["acoes"] }) {
  if (!acoes.length) return null;
  return (
    <Card className="p-4">
      <h2 className="flex items-center gap-2 font-bold text-zinc-900">
        <History className="h-4 w-4 text-primary" /> Alterações feitas pelo painel
      </h2>
      <ul className="mt-2 space-y-1 text-sm">
        {acoes.map((a) => (
          <li key={a.id} className="flex flex-wrap gap-x-2">
            <span className="w-32 shrink-0 text-xs text-zinc-400">
              {new Date(a.quando).toLocaleString("pt-BR")}
            </span>
            <b>
              {a.acao === "PAUSAR"
                ? "Pausou"
                : a.acao === "ATIVAR"
                  ? "Ativou"
                  : a.acao === "ORCAMENTO"
                    ? "Orçamento"
                    : a.acao === "LANCE"
                      ? "Lance"
                      : a.acao === "NEGATIVA"
                        ? "Negativa"
                        : a.acao}
            </b>
            <span>{a.nome}</span>
            <span className="text-zinc-500">
              ({a.plataforma === "GOOGLE" ? "Google" : "Meta"}
              {a.acao === "ORCAMENTO" ? `: ${a.de} → ${a.para}` : ""}
              {a.acao === "LANCE" ? `: ${a.para}` : ""}
              {a.acao === "NEGATIVA" ? `: ${a.para}` : ""})
            </span>
            {!a.ok && <span className="text-red-600">falhou: {a.erro}</span>}
          </li>
        ))}
      </ul>
    </Card>
  );
}
