import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { AUTOMOTIVA_ATIVA } from "@/lib/linhas";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Building2,
  BarChart3,
  LayoutDashboard,
  Package,
  LogOut,
  Tags,
  Calculator,
  Image,
  Flame,
  Magnet,
  TrendingUp,
  LayoutTemplate,
  Globe2,
  BookOpen,
  Users,
  ShoppingCart,
  CreditCard,
  Wallet,
  Mail,
  ChevronDown,
  ChevronRight,
  Bell,
  Pin,
  PinOff,
  Menu,
  X,
  ExternalLink,
  Home,
  Sparkles,
  Smartphone,
  Instagram,
  Plug,
  Megaphone,
  Route as RouteIcon,
  ShoppingBag,
  Star,
  type LucideIcon,
  Landmark,
  ReceiptText,
  Boxes,
  Target,
  Store,
  Check,
  CheckCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getSessionFn } from "@/lib/user-auth";
import {
  getContadoresAdminFn,
  CONTADORES_VAZIO,
  type ContadoresAdmin,
} from "@/lib/admin-contadores";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin — AGRO PARTS" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLayout,
});

// Menu do painel. Itens com `sub` abrem e fecham com clique (e já abrem quando a página atual está dentro).
// `badge` liga o item/subitem a um contador de pendências (ver admin-contadores.ts): vira pílula vermelha.
type Contador = keyof ContadoresAdmin;
type Sub = { to: string; label: string; search?: Record<string, string>; badge?: Contador };
type Item = {
  label: string;
  icon: LucideIcon;
  to?: string;
  search?: Record<string, string>;
  exact?: boolean;
  sub?: Sub[];
  badge?: Contador;
};
type Grupo = { titulo: string; icon: LucideIcon; itens: Item[] };

const GRUPOS: Grupo[] = [
  {
    titulo: "Visão geral",
    icon: LayoutDashboard,
    itens: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { to: "/admin/crescimento", label: "Crescimento da empresa", icon: TrendingUp },
      { to: "/admin/visitantes", label: "Visitantes", icon: Globe2 },
      { to: "/admin/jornadas", label: "Jornada dos visitantes", icon: RouteIcon },
      { to: "/admin/analises", label: "Análises (10 ferramentas)", icon: BarChart3 },
      { to: "/admin/interesse", label: "Interesse dos clientes", icon: Flame },
      { to: "/admin/google", label: "Posições no Google", icon: TrendingUp },
    ],
  },
  {
    titulo: "Vendas",
    icon: ShoppingBag,
    itens: [
      { to: "/admin/clientes", label: "Clientes", icon: Users, badge: "clientes" },
      { to: "/admin/captura", label: "Captação de visitantes", icon: Magnet },
      { to: "/admin/carrinhos", label: "Carrinhos", icon: ShoppingCart, badge: "carrinhos" },
      {
        to: "/admin/pagamentos",
        label: "Pagamentos (links)",
        icon: CreditCard,
        badge: "pagamentos",
      },
      { to: "/admin/vendas", label: "Vendas e etiquetas", icon: ShoppingBag, badge: "vendas" },
      { to: "/admin/financeiro", label: "Financeiro", icon: Wallet },
      { to: "/admin/fiscal", label: "Fiscal (MEI e notas)", icon: Landmark, badge: "fiscal" },
      { to: "/admin/extratos", label: "Extrato do banco", icon: ReceiptText },
      { to: "/admin/avaliacoes", label: "Avaliações", icon: Star, badge: "avaliacoes" },
    ],
  },
  {
    titulo: "Marketplace",
    icon: Store,
    itens: [
      {
        label: "Máquinas (marketplace)",
        icon: Store,
        sub: [
          { to: "/admin/marketplace", search: { aba: "resumo" }, label: "Resumo" },
          { to: "/admin/marketplace", search: { aba: "crecimiento" }, label: "Crescimento" },
          { to: "/admin/marketplace", search: { aba: "anuncios" }, label: "Anúncios" },
          { to: "/admin/marketplace-lote", label: "Anúncios em lote" },
          { to: "/admin/marketplace", search: { aba: "lojas" }, label: "Lojas" },
          {
            to: "/admin/marketplace",
            search: { aba: "denuncias" },
            label: "Denúncias",
            badge: "mkt_denuncias",
          },
          {
            to: "/admin/marketplace",
            search: { aba: "verificaciones" },
            label: "Verificações",
            badge: "mkt_verificacoes",
          },
        ],
      },
    ],
  },
  {
    titulo: "Exportação e cotações",
    icon: Building2,
    itens: [
      {
        label: "Mayorista (empresas)",
        icon: Building2,
        sub: [
          {
            to: "/admin/empresas",
            search: { aba: "cotacoes" },
            label: "Cotações (atacado)",
            badge: "cotacoes_atacado",
          },
          { to: "/admin/empresas", search: { aba: "empresas" }, label: "Empresas" },
          { to: "/admin/empresas", search: { aba: "catalogo" }, label: "Catálogo de exportação" },
          { to: "/admin/empresas", search: { aba: "embarques" }, label: "Embarques" },
          { to: "/admin/empresas", search: { aba: "aduana" }, label: "Aduana" },
          { to: "/admin/empresas", search: { aba: "despachantes" }, label: "Despachantes" },
          { to: "/admin/empresas", search: { aba: "descontos" }, label: "Descontos" },
        ],
      },
      { to: "/admin/cubagem", label: "Cubagem / Logística", icon: Boxes },
      { to: "/admin/prospeccion", label: "Prospecção (importadores)", icon: Target },
      {
        to: "/admin/cotacoes",
        label: "Solicitações do site (cotizar)",
        icon: Calculator,
        badge: "cotacoes_site",
      },
    ],
  },
  {
    titulo: "Marketing",
    icon: Megaphone,
    itens: [
      {
        label: "E-mail marketing",
        icon: Mail,
        sub: [
          { to: "/admin/email-central", label: "Central" },
          { to: "/admin/emails", label: "Campanhas" },
          { to: "/admin/automacoes", label: "Automações" },
          { to: "/admin/emails/interesse", label: "Peças vistas (sem orçamento)" },
          { to: "/admin/emails/analise", label: "Análise" },
          { to: "/admin/emails/funil", label: "Funil e remarketing" },
          { to: "/admin/emails/anuncios", label: "Anúncios" },
          { to: "/admin/emails/guia", label: "Guia (como usar)" },
        ],
      },
      {
        label: "Instagram e Facebook",
        icon: Instagram,
        sub: [
          {
            to: "/admin/instagram",
            search: { tela: "estudio" },
            label: "Estúdio (37 ferramentas)",
          },
          {
            to: "/admin/instagram",
            search: { tela: "estudio", f: "importar" },
            label: "Importar campanha",
          },
          {
            to: "/admin/instagram",
            search: { tela: "estudio", f: "banco" },
            label: "Banco de posts",
          },
          {
            to: "/admin/instagram",
            search: { tela: "estudio", f: "fila" },
            label: "Agendamento automático",
          },
          { to: "/admin/instagram", search: { tela: "publicar" }, label: "Publicar" },
          { to: "/admin/instagram", search: { tela: "publicacoes" }, label: "Publicações" },
          { to: "/admin/instagram", search: { tela: "calendario" }, label: "Calendário" },
          { to: "/admin/instagram", search: { tela: "numeros" }, label: "Números" },
        ],
      },
      { to: "/admin/popup", label: "Pop-up de cadastro", icon: Sparkles },
      { to: "/admin/carteira", label: "Carteira de clientes", icon: Wallet },
      { to: "/admin/ig-dm", label: "Instagram: comentário → DM", icon: Instagram },
      { to: "/admin/posts-auto", label: "Posts automáticos (IG)", icon: Sparkles },
      { to: "/admin/push", label: "App e notificações", icon: Smartphone },
      { to: "/admin/campanhas", label: "Campanhas e cupons", icon: Flame },
      { to: "/admin/ads", label: "Central de Anúncios", icon: BarChart3 },
      { to: "/admin/meta-ads", label: "Meta Ads (Facebook/Instagram)", icon: Megaphone },
      { to: "/admin/anuncios", label: "Criador de anúncios", icon: Megaphone },
      { to: "/admin/marketing", label: "Integrações (Meta e Google)", icon: Plug },
    ],
  },
  {
    titulo: "Catálogo",
    icon: Package,
    itens: [
      {
        label: "Produtos",
        icon: Package,
        sub: [
          { to: "/admin/produtos", label: "Todos os produtos" },
          { to: "/admin/precificar", label: "Precificar uma a uma" },
          { to: "/admin/pesquisa-precos", label: "Pesquisa de preços" },
          { to: "/admin/fotos-lote", label: "Fotos em lote" },
          { to: "/admin/upload", label: "Importar planilha" },
          ...(AUTOMOTIVA_ATIVA ? [{ to: "/admin/pellegrino", label: "Extração Pellegrino" }] : []),
        ],
      },
      AUTOMOTIVA_ATIVA
        ? {
            label: "Categorias",
            icon: Tags,
            sub: [
              { to: "/admin/categorias", search: { linha: "AGRICOLA" }, label: "Linha Agrícola" },
              {
                to: "/admin/categorias",
                search: { linha: "AUTOMOTIVA" },
                label: "Linha Automotiva",
              },
            ],
          }
        : {
            to: "/admin/categorias",
            search: { linha: "AGRICOLA" },
            label: "Categorias",
            icon: Tags,
          },
      { to: "/admin/catalogos", label: "Catálogos (PDF)", icon: BookOpen },
    ],
  },
  {
    titulo: "Site",
    icon: LayoutTemplate,
    itens: [
      { to: "/admin/cms", label: "CMS de Páginas (novo)", icon: LayoutTemplate },
      { to: "/admin/construtor", label: "Construtor da Home", icon: LayoutTemplate },
      { to: "/admin/homepage", label: "Página inicial (clássico)", icon: Home },
      { to: "/admin/banners", label: "Banners", icon: Image },
    ],
  },
];

const ativo = (path: string, to: string, exact?: boolean) =>
  exact ? path === to : path === to || path.startsWith(to + "/");
const CHAVE = "admin_menu_fixo";
const VISTOS = "admin_vistos"; // contagem já "vista" por pendência: o vermelho some até chegar algo novo
const DISPENSADOS = "admin_dispensados"; // contagem "excluída" da Central: a linha some até chegar algo novo
const CHAVES = Object.keys(CONTADORES_VAZIO) as Contador[];

// Soma dos badges de um item (incluindo seus subitens) e de um grupo inteiro
const somaItem = (it: Item, c: ContadoresAdmin) =>
  (it.badge ? c[it.badge] : 0) +
  (it.sub?.reduce((s, sb) => s + (sb.badge ? c[sb.badge] : 0), 0) ?? 0);
const somaGrupo = (g: Grupo, c: ContadoresAdmin) =>
  g.itens.reduce((t, it) => t + somaItem(it, c), 0);

// Cada pendência → rótulo, ícone e para onde leva (usado na Central de notificações e nos toasts)
type Pendencia = {
  chave: Contador;
  label: string;
  icon: LucideIcon;
  to: string;
  search?: Record<string, string>;
};
const PENDENCIAS: Pendencia[] = [
  { chave: "cotacoes_site", label: "Cotações do site", icon: Calculator, to: "/admin/cotacoes" },
  {
    chave: "cotacoes_atacado",
    label: "Cotações de atacado",
    icon: Building2,
    to: "/admin/empresas",
    search: { aba: "cotacoes" },
  },
  {
    chave: "carrinhos",
    label: "Carrinhos abandonados",
    icon: ShoppingCart,
    to: "/admin/carrinhos",
  },
  { chave: "clientes", label: "Leads novos", icon: Users, to: "/admin/clientes" },
  { chave: "vendas", label: "Vendas a processar", icon: ShoppingBag, to: "/admin/vendas" },
  {
    chave: "pagamentos",
    label: "Pagamentos a conferir",
    icon: CreditCard,
    to: "/admin/pagamentos",
  },
  { chave: "fiscal", label: "Notas fiscais com erro", icon: Landmark, to: "/admin/fiscal" },
  { chave: "avaliacoes", label: "Avaliações a moderar", icon: Star, to: "/admin/avaliacoes" },
  {
    chave: "mkt_denuncias",
    label: "Denúncias (marketplace)",
    icon: Store,
    to: "/admin/marketplace",
    search: { aba: "denuncias" },
  },
  {
    chave: "mkt_verificacoes",
    label: "Verificações (marketplace)",
    icon: Store,
    to: "/admin/marketplace",
    search: { aba: "verificaciones" },
  },
];

// A página de uma pendência está aberta agora? (rota + chaves de busca batem)
const pendenciaAtiva = (p: Pendencia, path: string, busca: Record<string, unknown>) =>
  ativo(path, p.to) &&
  Object.keys(p.search ?? {}).every((k) => (p.search?.[k] ?? "") === String(busca[k] ?? ""));

// Caminho da rota ativa (Grupo › Página) para o cabeçalho padrão, derivado do próprio menu
function caminhoDaRota(
  path: string,
  search: Record<string, unknown>,
): { grupo?: string; item?: string } {
  for (const g of GRUPOS) {
    for (const it of g.itens) {
      if (it.to && ativo(path, it.to, it.exact)) return { grupo: g.titulo, item: it.label };
      if (it.sub) {
        for (const s of it.sub) {
          const chaves = Object.keys(s.search ?? {});
          if (
            ativo(path, s.to) &&
            chaves.every((k) => (s.search?.[k] ?? "") === String(search[k] ?? ""))
          )
            return { grupo: g.titulo, item: `${it.label} › ${s.label}` };
        }
        if (it.sub.some((s) => ativo(path, s.to))) return { grupo: g.titulo, item: it.label };
      }
    }
  }
  return {};
}

// Pílula vermelha de pendências. `mini` = flutuando no canto de um ícone (modo recolhido).
function Pilula({ n, mini }: { n: number; mini?: boolean }) {
  if (!n) return null;
  const txt = n > 9 ? "9+" : String(n);
  if (mini)
    return (
      <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-card">
        {txt}
      </span>
    );
  return (
    <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-none text-white">
      {txt}
    </span>
  );
}

function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;
  const [authorized, setAuthorized] = useState(false);
  const [usuario, setUsuario] = useState<{ nome: string; email: string } | null>(null);
  const [fixo, setFixo] = useState(false); // sidebar fixada aberta (senão, rail que abre no hover)
  const [hover, setHover] = useState(false);
  const [gaveta, setGaveta] = useState(false);
  const [central, setCentral] = useState(false); // central de notificações (painel lateral direito)
  const [abertos, setAbertos] = useState<Record<string, boolean>>({});
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contAnterior = useRef<ContadoresAdmin | null>(null);
  // Pendências já vistas: contagem vista por chave. O badge vermelho mostra só o que é novo.
  const [vistos, setVistos] = useState<Partial<Record<Contador, number>>>({});
  // Pendências dispensadas (excluídas) da Central: some a linha até a contagem subir de novo.
  const [dispensados, setDispensados] = useState<Partial<Record<Contador, number>>>({});

  useEffect(() => {
    getSessionFn()
      .then((session) => {
        if (session?.role === "ADMIN") {
          setUsuario({ nome: session.nome, email: session.email });
          setAuthorized(true);
          // Aparelho da equipe: as visitas dele não entram nas estatísticas (mesmo deslogado)
          try {
            localStorage.setItem("ap_equipe", "1");
          } catch {
            /* sem localStorage */
          }
        } else window.location.href = "/login";
      })
      .catch(() => (window.location.href = "/login"));
    try {
      setFixo(localStorage.getItem(CHAVE) === "1");
      const v = localStorage.getItem(VISTOS);
      if (v) setVistos(JSON.parse(v) as Partial<Record<Contador, number>>);
      const d = localStorage.getItem(DISPENSADOS);
      if (d) setDispensados(JSON.parse(d) as Partial<Record<Contador, number>>);
    } catch {
      /* sem localStorage: rail + hover */
    }
  }, []);

  // Contadores de pendências (badges vermelhos). Atualiza a cada minuto, só com a aba em foco.
  const { data: contadores } = useQuery({
    queryKey: ["admin-contadores"],
    queryFn: () => getContadoresAdminFn(),
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    staleTime: 30_000,
    enabled: authorized,
  });
  const cont = contadores ?? CONTADORES_VAZIO;
  const rota = caminhoDaRota(path, (location.search ?? {}) as Record<string, unknown>);

  // «Novos» = pendências ainda não vistas (contagem atual − já vista). É isto que acende o vermelho.
  const novos = CHAVES.reduce((o, k) => {
    o[k] = Math.max(0, cont[k] - Math.min(vistos[k] ?? 0, cont[k]));
    return o;
  }, {} as ContadoresAdmin);
  const totalNovo = Object.values(novos).reduce((a, b) => a + b, 0);
  const guardarVistos = (v: Partial<Record<Contador, number>>) => {
    try {
      localStorage.setItem(VISTOS, JSON.stringify(v));
    } catch {
      /* sem localStorage */
    }
  };
  const marcarVistos = (chaves: Contador[]) =>
    setVistos((prev) => {
      const next = { ...prev };
      for (const k of chaves) next[k] = cont[k];
      guardarVistos(next);
      return next;
    });
  const guardarDispensados = (v: Partial<Record<Contador, number>>) => {
    try {
      localStorage.setItem(DISPENSADOS, JSON.stringify(v));
    } catch {
      /* sem localStorage */
    }
  };
  // Excluir (dispensar): some a linha da Central até a contagem subir e também marca como lido,
  // para o vermelho sumir em todos os lugares (sidebar, sino, bottom-nav).
  const dispensar = (chaves: Contador[]) => {
    marcarVistos(chaves);
    setDispensados((prev) => {
      const next = { ...prev };
      for (const k of chaves) next[k] = cont[k];
      guardarDispensados(next);
      return next;
    });
  };
  // Abre a central sem marcar nada: você decide o que marcar como lido ou excluir.
  const abrirCentral = () => setCentral(true);
  // Pendências visíveis na Central: têm itens em aberto e não foram dispensadas nessa contagem.
  const visiveis = PENDENCIAS.filter(
    (p) => cont[p.chave] > 0 && cont[p.chave] > (dispensados[p.chave] ?? 0),
  );
  const totalNovoVisivel = visiveis.reduce((t, p) => t + novos[p.chave], 0);

  // Avisa (toast) quando uma pendência nova aparece. Não dispara na primeira carga.
  useEffect(() => {
    if (!contadores) return;
    const prev = contAnterior.current;
    if (prev) {
      for (const p of PENDENCIAS) {
        const delta = contadores[p.chave] - prev[p.chave];
        if (delta > 0)
          toast(`${delta > 1 ? `${delta} novas` : "Nova"} · ${p.label}`, {
            action: {
              label: "Abrir",
              onClick: () => navigate({ to: p.to as any, search: p.search as any }),
            },
          });
      }
    }
    contAnterior.current = contadores;
  }, [contadores, navigate]);

  // Fecha a gaveta e a central ao trocar de página
  useEffect(() => {
    setGaveta(false);
    setCentral(false);
  }, [path]);

  // Some o vermelho do que já foi visto: ao abrir a página da pendência e ao resolver itens.
  useEffect(() => {
    if (!contadores) return;
    const busca = (location.search ?? {}) as Record<string, unknown>;
    setVistos((prev) => {
      const next = { ...prev };
      let mudou = false;
      for (const k of CHAVES) {
        const visto = next[k];
        // item resolvido: a marca "visto" não pode ficar acima do real (senão o próximo novo não acende)
        if (visto != null && visto > contadores[k]) {
          next[k] = contadores[k];
          mudou = true;
        }
      }
      for (const p of PENDENCIAS) {
        if (pendenciaAtiva(p, path, busca) && next[p.chave] !== contadores[p.chave]) {
          next[p.chave] = contadores[p.chave];
          mudou = true;
        }
      }
      if (mudou) guardarVistos(next);
      return mudou ? next : prev;
    });
  }, [contadores, path, location.search]);

  // Re-arma os "excluídos": se a pendência caiu (itens resolvidos), a marca não pode ficar acima do
  // real — senão um item novo não reaparece na Central.
  useEffect(() => {
    if (!contadores) return;
    setDispensados((prev) => {
      const next = { ...prev };
      let mudou = false;
      for (const k of CHAVES) {
        const d = next[k];
        if (d != null && d > contadores[k]) {
          next[k] = contadores[k];
          mudou = true;
        }
      }
      if (mudou) guardarDispensados(next);
      return mudou ? next : prev;
    });
  }, [contadores]);

  const alternarFixo = () => {
    setFixo((v) => {
      try {
        localStorage.setItem(CHAVE, v ? "0" : "1");
      } catch {
        /* sem localStorage: só não lembra */
      }
      return !v;
    });
  };
  const aoEntrar = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setHover(true);
  };
  const aoSair = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setHover(false), 150);
  };
  const handleLogout = async (todos = false) => {
    await fetch("/api/auth/logout", { method: "POST", body: JSON.stringify({ todos }) });
    navigate({ to: "/login" });
  };
  // Perdeu o celular ou entrou num computador de outra pessoa: derruba todos os logins
  const sairDeTodos = () => {
    if (
      confirm(
        "Sair do painel em todos os aparelhos (celular, computador)? Você entra de novo aqui.",
      )
    )
      void handleLogout(true);
  };

  if (!authorized) return null;

  const expandido = fixo || hover;

  const iniciais = (usuario?.nome ?? "AD")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const Navegacao = ({ compacto }: { compacto: boolean }) => (
    <nav className="flex flex-col gap-5">
      {GRUPOS.map((g) => {
        const totalG = somaGrupo(g, novos);
        return (
          <div key={g.titulo}>
            {compacto ? (
              <div className="mx-auto mb-2 h-px w-8 bg-border" />
            ) : (
              <p className="mb-1.5 flex items-center gap-2 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground/70">
                {g.titulo}
                {totalG > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600/90 px-1 text-[9px] font-bold leading-none text-white">
                    {totalG > 9 ? "9+" : totalG}
                  </span>
                )}
              </p>
            )}
            <ul className="flex flex-col gap-0.5">
              {g.itens.map((it) => {
                const totalIt = somaItem(it, novos);
                if (it.sub) {
                  const dentro = it.sub.some((s) => ativo(path, s.to));
                  const aberto = abertos[it.label] ?? dentro;
                  if (compacto) {
                    // Recolhido: o ícone leva à primeira subpágina
                    return (
                      <li key={it.label}>
                        <Link
                          to={it.sub[0].to as any}
                          search={it.sub[0].search as any}
                          title={it.label}
                          className={cn(
                            "relative mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition",
                            dentro
                              ? "bg-primary text-white"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          <it.icon className="h-5 w-5" />
                          <Pilula n={totalIt} mini />
                        </Link>
                      </li>
                    );
                  }
                  return (
                    <li key={it.label}>
                      <button
                        type="button"
                        onClick={() => setAbertos((a) => ({ ...a, [it.label]: !aberto }))}
                        aria-expanded={aberto}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                          dentro
                            ? "text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <it.icon
                          className={cn("h-4 w-4 shrink-0", dentro ? "text-primary" : "opacity-70")}
                        />
                        <span className="flex-1 text-left">{it.label}</span>
                        {!aberto && <Pilula n={totalIt} />}
                        <ChevronDown
                          className={cn("h-4 w-4 transition-transform", aberto && "rotate-180")}
                        />
                      </button>
                      {aberto && (
                        <ul className="ml-5 mt-0.5 flex flex-col gap-0.5 border-l pl-3">
                          {it.sub.map((s) => {
                            // Só o item mais específico acende (/admin/emails/analise não acende «Campanhas»)
                            // Itens da mesma página separados pela busca (?tela=…&f=…): compara as chaves
                            const busca = (location.search ?? {}) as Record<string, unknown>;
                            const chaves = [
                              ...new Set(it.sub!.flatMap((o) => Object.keys(o.search ?? {}))),
                            ];
                            const on =
                              ativo(path, s.to) &&
                              !it.sub!.some(
                                (o) => o.to.length > s.to.length && ativo(path, o.to),
                              ) &&
                              chaves.every((k) => (s.search?.[k] ?? "") === String(busca[k] ?? ""));
                            return (
                              <li key={s.label}>
                                <Link
                                  to={s.to as any}
                                  search={s.search as any}
                                  className={cn(
                                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition",
                                    on
                                      ? "bg-primary/10 font-semibold text-primary"
                                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                  )}
                                >
                                  <span className="flex-1">{s.label}</span>
                                  <Pilula n={s.badge ? novos[s.badge] : 0} />
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                }
                const on = ativo(path, it.to!, it.exact);
                return (
                  <li key={it.label}>
                    <Link
                      to={it.to as any}
                      search={it.search as any}
                      title={compacto ? it.label : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-lg text-sm font-medium transition",
                        compacto
                          ? "relative mx-auto h-11 w-11 justify-center rounded-xl"
                          : "px-3 py-2.5",
                        on
                          ? compacto
                            ? "bg-primary text-white"
                            : "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <it.icon
                        className={cn(
                          "shrink-0",
                          compacto ? "h-5 w-5" : "h-4 w-4",
                          !on && !compacto && "opacity-70",
                        )}
                      />
                      {!compacto && <span className="flex-1">{it.label}</span>}
                      <Pilula n={totalIt} mini={compacto} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  const Marca = ({ compacto }: { compacto: boolean }) => (
    <Link to="/admin" className={cn("flex items-center gap-3", compacto && "justify-center")}>
      <img src="/logo.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0" />
      {!compacto && (
        <div className="leading-tight">
          <p className="text-lg font-black tracking-tight text-primary">AGRO PARTS</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Painel de controle
          </p>
        </div>
      )}
    </Link>
  );

  const Rodape = ({ compacto }: { compacto: boolean }) => (
    <div className={cn("border-t p-3", compacto && "px-2")}>
      {!compacto && (
        <div className="mb-2 flex items-center gap-3 px-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
            {iniciais}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{usuario?.nome ?? "Administrador"}</p>
            <p className="truncate text-xs text-muted-foreground">{usuario?.email}</p>
          </div>
        </div>
      )}
      <div className={cn("flex gap-1", compacto ? "flex-col items-center" : "")}>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          title="Ver o site"
          className={cn(
            "flex items-center gap-2 rounded-lg text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground",
            compacto ? "h-10 w-10 justify-center" : "flex-1 px-3 py-2",
          )}
        >
          <ExternalLink className="h-4 w-4" /> {!compacto && "Ver site"}
        </a>
        <button
          onClick={() => handleLogout()}
          title="Sair do painel"
          className={cn(
            "flex items-center gap-2 rounded-lg text-sm text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive",
            compacto ? "h-10 w-10 justify-center" : "flex-1 px-3 py-2",
          )}
        >
          <LogOut className="h-4 w-4" /> {!compacto && "Sair"}
        </button>
      </div>
      {!compacto && (
        <button
          onClick={sairDeTodos}
          className="mt-1 w-full rounded-lg px-3 py-1.5 text-left text-xs text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
        >
          Sair de todos os aparelhos
        </button>
      )}
    </div>
  );

  // Bottom-nav do celular: atalhos para o que mais pede atenção + «Menu» (abre a gaveta)
  const bottomNav: Array<{
    label: string;
    icon: LucideIcon;
    to?: string;
    search?: Record<string, string>;
    n: number;
    acao?: () => void;
    on?: boolean;
  }> = [
    { label: "Painel", icon: LayoutDashboard, to: "/admin", n: 0, on: path === "/admin" },
    {
      label: "Vendas",
      icon: ShoppingBag,
      to: "/admin/vendas",
      n: novos.vendas,
      on: ativo(path, "/admin/vendas"),
    },
    {
      label: "Cotizar",
      icon: Calculator,
      to: "/admin/cotacoes",
      n: novos.cotacoes_site,
      on: ativo(path, "/admin/cotacoes"),
    },
    { label: "Menu", icon: Menu, n: totalNovo, acao: () => setGaveta(true) },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Computador: rail fixo que expande no hover (ou fixado) */}
      <aside
        onMouseEnter={aoEntrar}
        onMouseLeave={aoSair}
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden flex-col border-r bg-card transition-[width] duration-200 lg:flex",
          expandido ? "w-64 shadow-xl" : "w-[72px] shadow-sm",
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-2 p-4",
            !expandido && "flex-col px-2",
          )}
        >
          <Marca compacto={!expandido} />
          {expandido && (
            <button
              onClick={alternarFixo}
              title={fixo ? "Soltar menu (abrir no hover)" : "Fixar menu aberto"}
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {fixo ? <PinOff className="h-5 w-5" /> : <Pin className="h-5 w-5" />}
            </button>
          )}
        </div>
        <div
          className={cn(
            "flex-1 overflow-y-auto pb-4 [scrollbar-width:thin]",
            expandido ? "px-3" : "px-2",
          )}
        >
          <Navegacao compacto={!expandido} />
        </div>
        <Rodape compacto={!expandido} />
      </aside>

      {/* Celular: barra no topo + gaveta */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-card px-4 py-3 shadow-sm lg:hidden">
        <button
          onClick={() => setGaveta(true)}
          className="rounded-lg p-2 hover:bg-muted"
          aria-label="Abrir menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <Marca compacto={false} />
        <div className="flex items-center gap-1">
          <button
            onClick={abrirCentral}
            className="relative rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Notificações"
          >
            <Bell className="h-5 w-5" />
            {totalNovo > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-card">
                {totalNovo > 9 ? "9+" : totalNovo}
              </span>
            )}
          </button>
          <button
            onClick={() => handleLogout()}
            className="rounded-lg p-2 text-muted-foreground hover:text-destructive"
            aria-label="Sair"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>
      {gaveta && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setGaveta(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col bg-card shadow-xl animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between p-4">
              <Marca compacto={false} />
              <button
                onClick={() => setGaveta(false)}
                className="rounded-lg p-2 hover:bg-muted"
                aria-label="Fechar menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-4">
              <Navegacao compacto={false} />
            </div>
            <Rodape compacto={false} />
          </div>
        </div>
      )}

      {/* Central de notificações: painel lateral direito com as pendências e seus links */}
      {central && (
        <div className="fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-black/40" onClick={() => setCentral(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-card shadow-xl animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="flex items-center gap-2 font-bold">
                <Bell className="h-5 w-5 text-primary" /> Notificações
                {totalNovoVisivel > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-none text-white">
                    {totalNovoVisivel > 9 ? "9+" : totalNovoVisivel}
                  </span>
                )}
              </h2>
              <div className="flex items-center gap-1">
                {totalNovoVisivel > 0 && (
                  <button
                    onClick={() => marcarVistos(CHAVES)}
                    className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-primary hover:bg-muted"
                    title="Marcar todas como lidas"
                  >
                    <CheckCheck className="h-4 w-4" /> Todas
                  </button>
                )}
                <button
                  onClick={() => setCentral(false)}
                  className="rounded-lg p-2 hover:bg-muted"
                  aria-label="Fechar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {visiveis.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-16 text-center text-muted-foreground">
                  <span className="text-3xl">🎉</span>
                  <p className="text-sm font-medium">Tudo em dia — nada pendente.</p>
                </div>
              ) : (
                <ul className="flex flex-col gap-2">
                  {visiveis.map((p) => {
                    const novo = novos[p.chave] > 0;
                    return (
                      <li
                        key={p.chave}
                        className={cn(
                          "rounded-xl border p-3 transition",
                          novo ? "border-primary/30 bg-primary/5" : "bg-card",
                        )}
                      >
                        <Link
                          to={p.to as any}
                          search={p.search as any}
                          onClick={() => {
                            marcarVistos([p.chave]);
                            setCentral(false);
                          }}
                          className="flex items-center gap-3 text-sm"
                        >
                          <span
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                              novo ? "bg-red-50 text-red-600" : "bg-muted text-muted-foreground",
                            )}
                          >
                            <p.icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium">{p.label}</span>
                            <span className="block text-[11px] text-muted-foreground">
                              {novo
                                ? `${novos[p.chave]} ${novos[p.chave] > 1 ? "novas" : "nova"} · ${cont[p.chave]} em aberto`
                                : `${cont[p.chave]} em aberto`}
                            </span>
                          </span>
                          {novo ? (
                            <Pilula n={novos[p.chave]} />
                          ) : (
                            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-muted px-1.5 text-[10px] font-bold leading-none text-muted-foreground">
                              {cont[p.chave] > 9 ? "9+" : cont[p.chave]}
                            </span>
                          )}
                        </Link>
                        <div className="mt-2 flex items-center gap-1 border-t pt-2">
                          {novo && (
                            <button
                              onClick={() => marcarVistos([p.chave])}
                              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-muted"
                            >
                              <Check className="h-3.5 w-3.5" /> Marcar como lido
                            </button>
                          )}
                          <button
                            onClick={() => dispensar([p.chave])}
                            className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Excluir
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="mt-4 px-1 text-center text-[11px] text-muted-foreground">
                Atualiza sozinho a cada minuto. &quot;Excluir&quot; some com o aviso até chegar algo
                novo.
              </p>
            </div>
          </div>
        </div>
      )}

      <main className={cn("transition-[padding] duration-200", fixo ? "lg:pl-64" : "lg:pl-[72px]")}>
        {/* Cabeçalho padrão (desktop): caminho da rota + sino da central */}
        <div className="sticky top-0 z-20 hidden items-center justify-between gap-3 border-b bg-card/80 px-6 py-2.5 backdrop-blur lg:flex">
          <nav className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            {rota.grupo && (
              <>
                <span className="shrink-0">{rota.grupo}</span>
                <ChevronRight className="h-4 w-4 shrink-0 opacity-50" />
              </>
            )}
            <span className="truncate font-semibold text-foreground">{rota.item ?? "Painel"}</span>
          </nav>
          <div className="flex shrink-0 items-center gap-1">
            <button
              onClick={abrirCentral}
              title="Notificações"
              className="relative rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <Bell className="h-5 w-5" />
              {totalNovo > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-card">
                  {totalNovo > 9 ? "9+" : totalNovo}
                </span>
              )}
            </button>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <ExternalLink className="h-4 w-4" /> Ver site
            </a>
          </div>
        </div>
        <div className="mx-auto max-w-[1440px] p-4 pb-24 lg:p-8 lg:pb-8">
          <Outlet />
        </div>
      </main>

      {/* Bottom-nav do celular */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-card/95 backdrop-blur lg:hidden">
        {bottomNav.map((b) =>
          b.acao ? (
            <button
              key={b.label}
              onClick={b.acao}
              className="relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-muted-foreground"
            >
              <span className="relative">
                <b.icon className="h-5 w-5" />
                <Pilula n={b.n} mini />
              </span>
              {b.label}
            </button>
          ) : (
            <Link
              key={b.label}
              to={b.to as any}
              search={b.search as any}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition",
                b.on ? "text-primary" : "text-muted-foreground",
              )}
            >
              <span className="relative">
                <b.icon className="h-5 w-5" />
                <Pilula n={b.n} mini />
              </span>
              {b.label}
            </Link>
          ),
        )}
      </nav>
    </div>
  );
}
