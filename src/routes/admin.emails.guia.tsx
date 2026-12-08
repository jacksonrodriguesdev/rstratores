// Admin → E-mail marketing → Guia: tutorial dinâmico de TODAS as telas de e-mail.
// Página estática (não depende do banco): explica o que cada ferramenta faz, como usar
// passo a passo, as dicas e como tudo se conecta. Tem busca, acordeões e um checklist
// de primeiros passos que salva o progresso no próprio navegador (localStorage).
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronDown,
  CheckCircle2,
  Circle,
  Filter,
  Lightbulb,
  Mail,
  Megaphone,
  MousePointerClick,
  Search,
  Send,
  Sparkles,
  Store,
  Zap,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/emails/guia")({ component: Guia });

// ---------- Conteúdo do guia ----------
type Ferramenta = {
  id: string;
  icone: typeof Mail;
  cor: string;
  titulo: string;
  to: string;
  resumo: string;
  oque: string[];
  passos: string[];
  dicas: string[];
  conecta: string[];
};

const FERRAMENTAS: Ferramenta[] = [
  {
    id: "central",
    icone: Activity,
    cor: "#2a78d6",
    titulo: "Central",
    to: "/admin/email-central",
    resumo: "O painel de controle. Comece sempre por aqui.",
    oque: [
      "Mostra a SAÚDE da máquina dos últimos 30 dias: se o motor (Resend) está ligado, quantos clientes recebem e-mails, quantos foram entregues, a taxa de abertura, a de cliques e os rebotes.",
      "Diz o melhor dia e a melhor hora para enviar (quando seus clientes mais abrem).",
      "Lista as automações com um interruptor para ligar/desligar na hora.",
      "Lista as campanhas recentes com o status (rascunho, enviando, enviada…).",
      "Tem atalhos para Análise, Funil, Anúncios e Peças vistas.",
    ],
    passos: [
      "Olhe o cartão «Motor Resend»: se estiver «Desligado», nenhum e-mail sai — peça para configurar na Hostinger (ver o fim deste guia).",
      "Veja «Recebendo»: é quantos clientes têm e-mail válido e não saíram da lista.",
      "Acompanhe Abertura e Cliques: são a nota da máquina. Abertura boa fica acima de 25–30%.",
      "Ligue ou desligue uma automação direto no interruptor, sem abrir outra tela.",
    ],
    dicas: [
      "Se «Rebotes/queixas» subir, não force envios: a lista limpa sozinha quem não existe mais.",
      "A frase «Abrem mais quinta por volta das 10h» vale ouro: agende campanhas perto desse horário.",
    ],
    conecta: [
      "Os interruptores daqui são as mesmas automações da aba Automações.",
      "Os números são os mesmos da aba Análise (leem da mesma fonte, por isso batem).",
    ],
  },
  {
    id: "campanhas",
    icone: Mail,
    cor: "#eb6834",
    titulo: "Campanhas",
    to: "/admin/emails",
    resumo: "E-mails que VOCÊ dispara: uma oferta, um aviso, uma novidade.",
    oque: [
      "Lista todas as campanhas e o status de cada uma.",
      "«Nova campanha» abre um rascunho em branco; a galeria de modelos traz layouts prontos.",
      "Cada campanha pode ser copiada (para reaproveitar) ou excluída.",
      "No editor você monta o e-mail por blocos, escolhe o público e envia (agora, agendado ou teste).",
    ],
    passos: [
      "Clique em «Nova campanha» (ou escolha um modelo da galeria).",
      "Escreva o Assunto e o texto de prévia — é o que aparece na caixa de entrada.",
      "Monte o corpo com os blocos (texto, produtos, botão, cupom, WhatsApp…).",
      "Escolha o público (todos, ou um grupo) — o painel conta quantas pessoas vão receber.",
      "Mande um «Enviar teste» para o seu e-mail e confira no celular e no computador.",
      "Quando estiver bom: «Enviar agora» ou «Agendar» para a melhor hora.",
    ],
    dicas: [
      "Assunto curto (até 60 caracteres) e com {{nombre}} abre mais.",
      "Ligue o «Teste A/B de assunto»: o sistema manda dois assuntos para uma fração da lista, espera e envia o vencedor para o resto — sozinho.",
      "Depois de enviada, a campanha não pode ser desfeita. Por isso o teste primeiro.",
    ],
    conecta: [
      "O resultado de cada campanha aparece na Análise e no Funil.",
      "Os banners que aparecem dentro do e-mail vêm da aba Anúncios.",
      "Uma campanha criada no site (Campanhas e cupons) pode disparar e-mails automaticamente.",
    ],
  },
  {
    id: "automacoes",
    icone: Zap,
    cor: "#1baf7a",
    titulo: "Automações",
    to: "/admin/automacoes",
    resumo: "E-mails que saem SOZINHOS no momento certo. O coração da máquina.",
    oque: [
      "São 15 gatilhos prontos: Ofertas da loja, Boas-vindas, Cupom, Promoção, Preço baixou, Carrinho abandonado, Cliente inativo, Aniversário, Data comercial e mais.",
      "Cada uma você liga, personaliza o texto e pode limitar a um grupo de clientes.",
      "Depois de ligada, funciona sozinha: o agendador verifica a cada 10 minutos.",
      "Dá para rodar na hora para testar («Rodar agora» / «Enviar agora»).",
    ],
    passos: [
      "Clique em «Nova automação» e escolha o tipo (ex.: «Ofertas da loja»).",
      "Abra a automação e ajuste o texto, o banner e as opções do tipo (intervalo, cupom, passos…).",
      "Defina o público, se quiser mandar só para um grupo.",
      "Ligue o interruptor. Pronto — ela passa a enviar sozinha.",
    ],
    dicas: [
      "Comece ligando «Boas-vindas» e «Ofertas da loja»: pegam todo cliente novo e mantêm a loja na memória.",
      "As automações de resgate (Cliente inativo, Peças vistas) mandam em sequência de 3 toques, com cupom crescente. Deixe ligadas e esqueça.",
      "«Enviar no melhor horário» faz a automação esperar a hora em que seus clientes mais abrem.",
    ],
    conecta: [
      "Aparecem com interruptor também na Central.",
      "Os resultados entram na Análise e no Funil, igual às campanhas.",
      "«Peças vistas sem orçamento» tem uma tela própria e detalhada (aba Peças vistas).",
    ],
  },
  {
    id: "interesse",
    icone: Search,
    cor: "#8b5cf6",
    titulo: "Peças vistas (sem orçamento)",
    to: "/admin/emails/interesse",
    resumo: "A tela de perto da automação que resgata quem olhou peças e não pediu.",
    oque: [
      "Mostra os números da automação: enviados, abertos, cliques, idas ao WhatsApp, cupons usados, compras e faturamento.",
      "Lista cada e-mail enviado com as peças que foram, o cupom e o que o cliente fez.",
      "Mostra as peças mais enviadas e quem vai receber na próxima rodada.",
      "Daqui dá para criar, ligar, editar e rodar a automação.",
    ],
    passos: [
      "Se ainda não existe, clique para criar a automação «Peças vistas».",
      "Confira a prévia de quem receberá na próxima rodada.",
      "Ligue e deixe rodar; volte aqui para ver quem respondeu.",
    ],
    dicas: [
      "Use a ficha do cliente (botão ao lado de cada linha) para chamar no WhatsApp quem clicou e não comprou.",
      "Cupom exclusivo por envio: cada cliente recebe um código só dele.",
    ],
    conecta: ["É a mesma automação «interesse_sem_pedido» que aparece em Automações e na Central."],
  },
  {
    id: "analise",
    icone: BarChart3,
    cor: "#2a78d6",
    titulo: "Análise",
    to: "/admin/emails/analise",
    resumo: "O boletim da máquina: aberturas, cliques e o que virou venda.",
    oque: [
      "KPIs do período: enviados, entregues, abertura, cliques, idas ao WhatsApp e compras.",
      "Gráfico por dia (enviados × abertos × clicados) e tabela dia a dia.",
      "Mostra o faturamento atribuído aos e-mails.",
    ],
    passos: [
      "Escolha o período no topo.",
      "Leia a taxa de abertura (assunto bom?) e a de cliques (conteúdo/oferta bons?).",
      "Caia para o detalhe por dia quando algo chamar a atenção.",
    ],
    dicas: [
      "Abertura baixa = problema no ASSUNTO. Cliques baixos = problema na OFERTA ou no botão.",
      "Compare semanas: pequenas mudanças de assunto mudam muito o resultado.",
    ],
    conecta: [
      "Os mesmos números resumidos aparecem na Central.",
      "Para agir em cima dos resultados, vá para o Funil.",
    ],
  },
  {
    id: "funil",
    icone: Filter,
    cor: "#eb6834",
    titulo: "Funil e remarketing",
    to: "/admin/emails/funil",
    resumo: "De «enviados» até «compraram» — e um botão para reengajar cada grupo.",
    oque: [
      "Mostra o caminho: enviados → entregues → abriram → clicaram → visitaram o site → WhatsApp → compraram.",
      "Separa os clientes em grupos: «não abriram», «abriram e não clicaram», «clicaram e não compraram».",
      "Cria uma campanha de remarketing já apontada para o grupo escolhido.",
    ],
    passos: [
      "Veja onde as pessoas «caem» no funil (onde o número despenca).",
      "Escolha um grupo (ex.: «clicaram e não compraram» — os mais quentes).",
      "Clique para criar o remarketing: abre uma campanha nova já com esse público.",
      "Ajuste a oferta e envie.",
    ],
    dicas: [
      "«Não abriram» → reenvie com OUTRO assunto (o rascunho já vem com «¿Lo viste?»).",
      "«Clicaram e não compraram» → ofereça ajuda no WhatsApp ou um cupom; são os mais perto de comprar.",
    ],
    conecta: [
      "Começa a partir dos resultados da Análise.",
      "Termina criando uma Campanha nova (com o público já pronto).",
    ],
  },
  {
    id: "anuncios",
    icone: Megaphone,
    cor: "#1baf7a",
    titulo: "Anúncios (banners)",
    to: "/admin/emails/anuncios",
    resumo: "Banners que giram DENTRO dos e-mails, como propaganda da casa.",
    oque: [
      "Cada anúncio tem imagem, título, texto, botão e link.",
      "Você define onde ele pode aparecer, o peso (quanto gira) e o período (início/fim).",
      "Um anúncio ativo entra sozinho nas campanhas e automações.",
    ],
    passos: [
      "Clique em «Novo anúncio», suba a imagem e escreva o chamado.",
      "Escolha o link (ex.: /black-friday) e o botão.",
      "Ligue o anúncio. Ele passa a girar nos envios.",
    ],
    dicas: [
      "Tenha 2–3 anúncios ativos: o sistema reveza por cliente, então ninguém vê sempre o mesmo.",
      "Use o período para banners de data (começa e para sozinho).",
      "Uma campanha pode desligar o anúncio nela («sem anúncio») quando o próprio e-mail já é a oferta.",
    ],
    conecta: [
      "Entram nas Campanhas e nas Automações automaticamente.",
      "Os cliques nos banners contam na Análise.",
    ],
  },
];

const FLUXOS = [
  {
    titulo: "Mandar uma oferta hoje",
    passos: [
      "Central: confira que o motor está ligado.",
      "Campanhas → Nova campanha (ou um modelo).",
      "Monte, escolha o público, mande um teste para você.",
      "Enviar agora (ou agende perto da melhor hora).",
      "No dia seguinte, veja o resultado na Análise.",
    ],
  },
  {
    titulo: "Deixar a máquina trabalhando sozinha",
    passos: [
      "Automações → ligue «Boas-vindas» e «Ofertas da loja».",
      "Ligue os resgates: «Cliente inativo» e «Peças vistas».",
      "Ligue «Carrinho abandonado» e «Aniversário».",
      "Pronto: entram clientes e os e-mails saem sozinhos.",
    ],
  },
  {
    titulo: "Recuperar quem não comprou",
    passos: [
      "Análise: veja a última campanha.",
      "Funil: escolha «clicaram e não compraram».",
      "Crie o remarketing (público já vem pronto).",
      "Adicione um cupom e envie.",
    ],
  },
];

const DICAS_OURO = [
  "Teste SEMPRE no seu e-mail antes de enviar para a lista.",
  "O assunto decide a abertura; a oferta e o botão decidem o clique.",
  "Horário importa: a Central mostra quando seus clientes mais abrem.",
  "Não compre listas nem force envios: lista limpa = mais entregas.",
  "Deixe as automações ligadas; elas trabalham 24h por dia sem você.",
  "Um cupom exclusivo (um por cliente) converte mais que um genérico.",
];

const FAQ = [
  {
    q: "Os e-mails saem na hora que eu ligo uma automação?",
    r: "Não necessariamente. As automações são verificadas a cada 10 minutos pelo agendador; cada uma tem seu gatilho (ex.: cliente novo, preço que baixou). Para ver sair na hora, use «Rodar agora».",
  },
  {
    q: "Publicar o site (deploy) dispara e-mails?",
    r: "Não. O deploy só atualiza o site. Os e-mails dependem do agendador e dos gatilhos; nada é enviado só por publicar.",
  },
  {
    q: "O motor está «Desligado». E agora?",
    r: "Falta configurar RESEND_API_KEY e EMAIL_REMETENTE na Hostinger. Enquanto isso, você monta tudo normalmente, mas nada é enviado.",
  },
  {
    q: "Dá para desfazer um envio?",
    r: "Não. Por isso o «Enviar teste» e, nas campanhas, o teste A/B de assunto antes de ir para toda a lista.",
  },
  {
    q: "Quem recebe os e-mails?",
    r: "Clientes com e-mail válido que não saíram da lista. O número aparece na Central («Recebendo») e ao escolher o público em cada campanha.",
  },
];

const PRIMEIROS_PASSOS = [
  "Abrir a Central e confirmar que o motor está ligado",
  "Ligar as automações «Boas-vindas» e «Ofertas da loja»",
  "Criar e enviar um teste de uma campanha para o meu e-mail",
  "Criar 1 banner na aba Anúncios",
  "Ligar os resgates: «Cliente inativo» e «Peças vistas»",
  "Conferir a Análise depois do primeiro envio",
];

// ---------- Componente ----------
function Guia() {
  const [busca, setBusca] = useState("");
  const [abertos, setAbertos] = useState<Set<string>>(new Set(["central"]));
  const [feitos, setFeitos] = useState<Set<number>>(new Set());

  // Checklist salvo no navegador
  useEffect(() => {
    try {
      const raw = localStorage.getItem("guia-emails-feitos");
      if (raw) setFeitos(new Set(JSON.parse(raw)));
    } catch {
      /* ignora */
    }
  }, []);
  const marcar = (i: number) => {
    setFeitos((o) => {
      const n = new Set(o);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      try {
        localStorage.setItem("guia-emails-feitos", JSON.stringify([...n]));
      } catch {
        /* ignora */
      }
      return n;
    });
  };

  const q = busca.trim().toLowerCase();
  const lista = useMemo(() => {
    if (!q) return FERRAMENTAS;
    return FERRAMENTAS.filter((f) =>
      [f.titulo, f.resumo, ...f.oque, ...f.passos, ...f.dicas, ...f.conecta]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [q]);

  const toggle = (id: string) =>
    setAbertos((o) => {
      const n = new Set(o);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const todos = () => setAbertos(new Set(FERRAMENTAS.map((f) => f.id)));
  const nenhum = () => setAbertos(new Set());

  const prog = Math.round((feitos.size / PRIMEIROS_PASSOS.length) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      {/* Cabeçalho */}
      <div className="rounded-2xl border bg-gradient-to-br from-primary/10 to-transparent p-6">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <BookOpen className="h-7 w-7 text-primary" /> Guia da Máquina de E-mails
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Tudo o que você precisa para operar os e-mails da AGRO PARTS, mesmo sem nunca ter mexido
          antes. A ideia: <b>a máquina trabalha sozinha</b> e você só controla e acompanha. Leia os
          3 fluxos abaixo, siga o checklist e use a busca para achar qualquer assunto.
        </p>
      </div>

      {/* Como tudo se conecta */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <ArrowRight className="h-5 w-5 text-primary" /> Como tudo se conecta
        </h2>
        <Card className="space-y-4 p-5 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Caixa
              cor="#2a78d6"
              icone={Store}
              texto="Cliente entra / vê peças / abandona carrinho"
            />
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Caixa cor="#1baf7a" icone={Zap} texto="Automações disparam sozinhas" />
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Caixa cor="#eb6834" icone={Send} texto="Motor Resend envia o e-mail" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Caixa cor="#eb6834" icone={Mail} texto="Você cria Campanhas (envio manual)" />
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Caixa cor="#1baf7a" icone={Megaphone} texto="Banners (Anúncios) entram no e-mail" />
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Caixa cor="#eb6834" icone={Send} texto="Motor Resend envia" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Caixa cor="#eb6834" icone={Send} texto="E-mail enviado" />
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Caixa cor="#2a78d6" icone={BarChart3} texto="Análise mede abertura/cliques/vendas" />
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Caixa cor="#eb6834" icone={Filter} texto="Funil reengaja quem não comprou" />
          </div>
          <p className="border-t pt-3 text-xs text-muted-foreground">
            A <b>Central</b> fica por cima de tudo: mostra a saúde, liga/desliga automações e resume
            campanhas. É o seu ponto de partida.
          </p>
        </Card>
      </section>

      {/* Primeiros passos (checklist) */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <Sparkles className="h-5 w-5 text-primary" /> Primeiros passos
          <span className="ml-auto text-sm font-normal text-muted-foreground">
            {feitos.size}/{PRIMEIROS_PASSOS.length} feitos
          </span>
        </h2>
        <Card className="p-5">
          <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${prog}%` }}
            />
          </div>
          <ul className="space-y-1">
            {PRIMEIROS_PASSOS.map((p, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => marcar(i)}
                  className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm hover:bg-muted/50"
                >
                  {feitos.has(i) ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-muted-foreground" />
                  )}
                  <span className={cn(feitos.has(i) && "text-muted-foreground line-through")}>
                    {p}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* Fluxos comuns */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <ArrowRight className="h-5 w-5 text-primary" /> 3 coisas que você mais vai fazer
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {FLUXOS.map((f) => (
            <Card key={f.titulo} className="p-4">
              <p className="mb-2 font-bold">{f.titulo}</p>
              <ol className="space-y-1.5 text-sm text-muted-foreground">
                {f.passos.map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {i + 1}
                    </span>
                    <span>{p}</span>
                  </li>
                ))}
              </ol>
            </Card>
          ))}
        </div>
      </section>

      {/* As ferramentas (acordeão + busca) */}
      <section>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Mail className="h-5 w-5 text-primary" /> Cada tela, em detalhe
          </h2>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={todos}>
              Abrir tudo
            </Button>
            <Button variant="ghost" size="sm" onClick={nenhum}>
              Recolher
            </Button>
          </div>
        </div>
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar no guia (ex.: cupom, horário, teste, público…)"
            className="pl-9"
          />
        </div>

        <div className="space-y-2">
          {lista.map((f) => {
            const aberto = abertos.has(f.id);
            const Ic = f.icone;
            return (
              <Card key={f.id} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggle(f.id)}
                  className="flex w-full items-center gap-3 p-4 text-left hover:bg-muted/40"
                >
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-lg"
                    style={{ background: `${f.cor}1a` }}
                  >
                    <Ic className="h-5 w-5" style={{ color: f.cor }} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{f.titulo}</p>
                    <p className="truncate text-sm text-muted-foreground">{f.resumo}</p>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-muted-foreground transition-transform",
                      aberto && "rotate-180",
                    )}
                  />
                </button>
                {aberto && (
                  <div className="space-y-4 border-t p-4 text-sm">
                    <Bloco titulo="O que é / o que faz" itens={f.oque} />
                    <BlocoPassos titulo="Como usar" passos={f.passos} />
                    <Bloco titulo="Dicas" itens={f.dicas} icone={Lightbulb} corIcone="#eab308" />
                    <Bloco
                      titulo="Como se conecta"
                      itens={f.conecta}
                      icone={ArrowRight}
                      corIcone="#2a78d6"
                    />
                    <Link to={f.to}>
                      <Button size="sm" className="gap-1.5">
                        Abrir {f.titulo} <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                )}
              </Card>
            );
          })}
          {!lista.length && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nada encontrado para «{busca}». Tente outra palavra.
            </p>
          )}
        </div>
      </section>

      {/* Dicas de ouro */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <Lightbulb className="h-5 w-5 text-amber-500" /> Dicas de ouro
        </h2>
        <Card className="grid gap-2 p-5 sm:grid-cols-2">
          {DICAS_OURO.map((d, i) => (
            <div key={i} className="flex items-start gap-2 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{d}</span>
            </div>
          ))}
        </Card>
      </section>

      {/* Perguntas frequentes */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <MousePointerClick className="h-5 w-5 text-primary" /> Perguntas frequentes
        </h2>
        <div className="space-y-2">
          {FAQ.map((f, i) => (
            <Card key={i} className="p-4">
              <p className="font-semibold">{f.q}</p>
              <p className="mt-1 text-sm text-muted-foreground">{f.r}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Motor */}
      <section>
        <Card className="border-amber-300 bg-amber-50 p-5 text-amber-900">
          <p className="flex items-center gap-2 font-bold">
            <Send className="h-5 w-5" /> O motor de envio (Resend)
          </p>
          <p className="mt-2 text-sm">
            Todos os e-mails saem pelo Resend. Para ligar, é preciso ter <code>RESEND_API_KEY</code>{" "}
            e <code>EMAIL_REMETENTE</code> configurados na Hostinger (uma vez só). Com o webhook
            ligado, a máquina sabe quem abriu e clicou — é o que alimenta a Análise, o Funil e a
            melhor hora de envio. A Central mostra, no primeiro cartão, se está tudo ligado.
          </p>
        </Card>
      </section>
    </div>
  );
}

// ---------- Peças visuais ----------
function Caixa({ cor, icone: Ic, texto }: { cor: string; icone: typeof Mail; texto: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
      style={{ borderColor: `${cor}55`, background: `${cor}0d` }}
    >
      <Ic className="h-3.5 w-3.5 shrink-0" style={{ color: cor }} /> {texto}
    </span>
  );
}

function Bloco({
  titulo,
  itens,
  icone: Ic = CheckCircle2,
  corIcone = "#1baf7a",
}: {
  titulo: string;
  itens: string[];
  icone?: typeof Mail;
  corIcone?: string;
}) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {titulo}
      </p>
      <ul className="space-y-1.5">
        {itens.map((t, i) => (
          <li key={i} className="flex items-start gap-2">
            <Ic className="mt-0.5 h-4 w-4 shrink-0" style={{ color: corIcone }} />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BlocoPassos({ titulo, passos }: { titulo: string; passos: string[] }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {titulo}
      </p>
      <ol className="space-y-1.5">
        {passos.map((t, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {i + 1}
            </span>
            <span>{t}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
