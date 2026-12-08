import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Filter,
  Mail,
  Megaphone,
  MousePointerClick,
  Search,
  Send,
  Users,
  XCircle,
  Zap,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { EmailAbas } from "@/components/admin/EmailAbas";
import { BotaoTour } from "@/components/admin/BotaoTour";
import type { PassoTour } from "@/lib/tour";
import { statusEmailFn, listarCampanhasFn } from "@/lib/emails";
import { resumoEmailsFn } from "@/lib/email-marketing";
import { listarAutomacoesFn, ativarAutomacaoFn } from "@/lib/automacoes";
import { defTipo } from "@/lib/automacoes-tipos";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/email-central")({
  component: CentralPage,
});

const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");
const num = (n: number) => n.toLocaleString("pt-BR");
const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const STATUS: Record<string, [string, string]> = {
  NOVA: ["Rascunho", "bg-muted text-muted-foreground"],
  AGENDADA: ["Agendada", "bg-blue-100 text-blue-700"],
  ENVIANDO: ["Enviando", "bg-amber-100 text-amber-700"],
  ENVIADA: ["Enviada", "bg-emerald-100 text-emerald-700"],
  ERRO: ["Erro", "bg-red-100 text-red-700"],
};

const PASSOS_CENTRAL: PassoTour[] = [
  {
    titulo: "Bem-vindo à Central 👋",
    texto:
      "Este é o painel de controle da máquina de e-mails. Vou te mostrar, em 6 passos, o que tem em cada parte. Pode fechar a qualquer momento no «×».",
  },
  {
    alvo: '[data-tour="abas"]',
    titulo: "As abas",
    texto:
      "Por aqui você chega a todas as áreas: Campanhas, Automações, Análise, Funil e Anúncios. A Central é a visão geral de tudo.",
    lado: "bottom",
  },
  {
    alvo: '[data-tour="saude"]',
    titulo: "Saúde da máquina",
    texto:
      "A nota dos últimos 30 dias: se o motor está ligado, quantos clientes recebem, entregues, abertura, cliques e rebotes. Abertura boa fica acima de 25–30%.",
    lado: "bottom",
  },
  {
    alvo: '[data-tour="automacoes"]',
    titulo: "Automações (liga/desliga)",
    texto:
      "Os e-mails que saem sozinhos. Ligue ou desligue cada um no interruptor, sem sair daqui. É o coração da máquina.",
    lado: "top",
  },
  {
    alvo: '[data-tour="campanhas"]',
    titulo: "Campanhas recentes",
    texto: "Os e-mails que você dispara. Clique numa campanha para abrir e ver o resultado.",
    lado: "top",
  },
  {
    alvo: '[data-tour="atalhos"]',
    titulo: "Atalhos",
    texto: "Caminhos rápidos para Análise, Funil, Anúncios e Peças vistas.",
    lado: "top",
  },
  {
    alvo: '[data-tour="ajuda"]',
    titulo: "Precisa de mais?",
    texto:
      "O botão «Tour» repete esta visita quando quiser. O «Guia» abre o manual completo, com cada tela em detalhe. Bom trabalho! ✓",
    lado: "bottom",
  },
];

// E-mail marketing → Central: a "área de tecnologia de e-mails" num só lugar. Mostra a saúde da
// máquina (motor, lista, abertura, cliques), controla as automações (liga/desliga) e resume as
// campanhas. Tudo lê das mesmas fontes das outras telas, para os números baterem.
function CentralPage() {
  const qc = useQueryClient();
  const [mexendo, setMexendo] = useState<number | null>(null);
  const { data: st } = useQuery({ queryKey: ["email-status"], queryFn: () => statusEmailFn() });
  const { data: resumo } = useQuery({
    queryKey: ["email-resumo", 30],
    queryFn: () => resumoEmailsFn({ data: { dias: 30 } }),
  });
  const { data: autos } = useQuery({
    queryKey: ["automacoes"],
    queryFn: () => listarAutomacoesFn(),
  });
  const { data: camps } = useQuery({
    queryKey: ["campanhas"],
    queryFn: () => listarCampanhasFn(),
  });

  const t = resumo?.total;
  const ligadas = autos?.filter((a) => a.ativo).length ?? 0;
  const maxHora = resumo?.horas?.length ? Math.max(...resumo.horas) : 0;
  const maxDia = resumo?.semana?.length ? Math.max(...resumo.semana) : 0;
  const melhorHora = maxHora ? resumo!.horas.indexOf(maxHora) : null;
  const melhorDia = maxDia ? resumo!.semana.indexOf(maxDia) : null;

  const alternar = async (id: number, ativo: boolean) => {
    setMexendo(id);
    try {
      await ativarAutomacaoFn({ data: { id, ativo } });
      await qc.invalidateQueries({ queryKey: ["automacoes"] });
      toast.success(ativo ? "Automação ligada" : "Automação desligada");
    } catch (e: any) {
      toast.error(String(e?.message ?? e));
    } finally {
      setMexendo(null);
    }
  };

  const Kpi = ({
    icone: Ic,
    rotulo,
    valor,
    sub,
    cor,
  }: {
    icone: typeof Mail;
    rotulo: string;
    valor: string;
    sub?: string;
    cor?: string;
  }) => (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <Ic className={cn("h-4 w-4", cor)} /> {rotulo}
      </div>
      <p className="mt-1 text-2xl font-extrabold text-foreground">{valor}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </Card>
  );

  return (
    <div className="space-y-6">
      <div data-tour="abas">
        <EmailAbas atual="central" />
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Activity className="h-6 w-6 text-primary" /> Central de E-mails
          </h1>
          <p className="text-sm text-muted-foreground">
            A máquina de e-mails da AGRO PARTS num só lugar: saúde, automações e campanhas.
          </p>
        </div>
        <div className="flex items-center gap-2" data-tour="ajuda">
          <BotaoTour id="central" passos={PASSOS_CENTRAL} />
          <Link to="/admin/emails/guia">
            <Button variant="outline" className="gap-1.5">
              <BookOpen className="h-4 w-4" /> Guia (como usar)
            </Button>
          </Link>
        </div>
      </div>

      {st && !st.configurado && (
        <Card className="flex items-start gap-3 border-amber-300 bg-amber-50 p-4 text-amber-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="text-sm">
            <b>O motor está desligado.</b> Configure <code>RESEND_API_KEY</code> e{" "}
            <code>EMAIL_REMETENTE</code> na Hostinger para a máquina começar a enviar.
          </div>
        </Card>
      )}

      {/* Saúde da máquina */}
      <div data-tour="saude">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          Saúde da máquina (últimos 30 dias)
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <Kpi
            icone={st?.configurado ? CheckCircle2 : XCircle}
            rotulo="Motor Resend"
            valor={st?.configurado ? "Ligado" : "Desligado"}
            sub={st?.webhook ? "Webhook ok" : "Sem webhook"}
            cor={st?.configurado ? "text-emerald-600" : "text-red-600"}
          />
          <Kpi
            icone={Users}
            rotulo="Recebendo"
            valor={st ? num(st.recebem) : "—"}
            sub={st ? `de ${num(st.clientes)} clientes` : undefined}
          />
          <Kpi
            icone={Send}
            rotulo="Entregues"
            valor={t ? num(t.entregues) : "—"}
            sub="e-mails entregues"
          />
          <Kpi
            icone={Mail}
            rotulo="Abertura"
            valor={t ? pct(t.abertos, t.entregues) : "—"}
            sub={t ? `${num(t.abertos)} abriram` : undefined}
          />
          <Kpi
            icone={MousePointerClick}
            rotulo="Cliques"
            valor={t ? pct(t.clicados, t.abertos) : "—"}
            sub={t ? `${num(t.clicados)} clicaram` : undefined}
          />
          <Kpi
            icone={XCircle}
            rotulo="Rebotes/queixas"
            valor={t ? num(t.rebotes) : "—"}
            sub="saem da lista sozinhos"
            cor={t && t.rebotes > 0 ? "text-amber-600" : "text-muted-foreground"}
          />
        </div>
        {(t?.whatsapp || t?.compraram || melhorHora != null) && (
          <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
            {t && (t.whatsapp > 0 || t.compraram > 0) && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-3 py-1">
                <Activity className="h-4 w-4 text-emerald-600" />
                {num(t.whatsapp)} foram ao WhatsApp · {num(t.compraram)} compraram
              </span>
            )}
            {melhorHora != null && melhorDia != null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-3 py-1">
                <Clock className="h-4 w-4 text-primary" />
                Abrem mais {DIAS[melhorDia]} por volta das {melhorHora}h
              </span>
            )}
          </div>
        )}
      </div>

      {/* Automações */}
      <div data-tour="automacoes">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Automações {autos && `· ${ligadas}/${autos.length} ligadas`}
          </h2>
          <Link
            to="/admin/automacoes"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Abrir automações
          </Link>
        </div>
        <Card className="divide-y">
          {!autos ? (
            <p className="p-4 text-sm text-muted-foreground">Carregando…</p>
          ) : (
            autos.map((a) => {
              const def = defTipo(a.tipo);
              return (
                <div key={a.id} className="flex items-center gap-3 p-3">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg"
                    style={{ background: `${def.cor}1a` }}
                  >
                    {def.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      to="/admin/automacoes/$id"
                      params={{ id: String(a.id) }}
                      className="block truncate font-semibold hover:underline"
                    >
                      {a.nome}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      30d: {num(a.enviados30)} enviados · {pct(a.abertos30, a.enviados30)} abertura
                      {a.ultimo_erro && (
                        <span className="text-red-600"> · erro no último envio</span>
                      )}
                    </p>
                  </div>
                  <Switch
                    checked={a.ativo}
                    disabled={mexendo === a.id || !st?.configurado}
                    onCheckedChange={(v) => alternar(a.id, v)}
                  />
                </div>
              );
            })
          )}
        </Card>
      </div>

      {/* Campanhas recentes */}
      <div data-tour="campanhas">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Campanhas recentes
          </h2>
          <Link to="/admin/emails" className="text-sm font-semibold text-primary hover:underline">
            Abrir campanhas
          </Link>
        </div>
        <Card className="divide-y">
          {!camps ? (
            <p className="p-4 text-sm text-muted-foreground">Carregando…</p>
          ) : !camps.length ? (
            <p className="p-4 text-sm text-muted-foreground">Nenhuma campanha ainda.</p>
          ) : (
            camps.slice(0, 5).map((c) => {
              const [rot, cls] = STATUS[c.status] ?? STATUS.NOVA;
              return (
                <Link
                  key={c.id}
                  to="/admin/emails/$id"
                  params={{ id: String(c.id) }}
                  className="flex items-center gap-3 p-3 hover:bg-muted/40"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{c.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.enviados > 0
                        ? `${num(c.enviados)} enviados · ${pct(c.abertos, c.enviados)} abertura`
                        : "ainda não enviada"}
                    </p>
                  </div>
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", cls)}>
                    {rot}
                  </span>
                </Link>
              );
            })
          )}
        </Card>
      </div>

      {/* Atalhos */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-tour="atalhos">
        {(
          [
            ["/admin/emails/analise", BarChart3, "Análise"],
            ["/admin/emails/funil", Filter, "Funil e remarketing"],
            ["/admin/emails/anuncios", Megaphone, "Anúncios (banners)"],
            ["/admin/emails/interesse", Search, "Peças vistas"],
          ] as const
        ).map(([to, Ic, rot]) => (
          <Link key={to} to={to}>
            <Card className="flex items-center gap-2 p-3 text-sm font-semibold hover:bg-muted/40">
              <Ic className="h-4 w-4 text-primary" /> {rot}
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
