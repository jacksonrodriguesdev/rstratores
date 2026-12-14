import { BarraCampanha, useCampanha } from "@/components/campanha/Campanha";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Tractor,
  Car,
  MessageCircle,
  ChevronDown,
  LayoutGrid,
  User,
  Camera,
  ShoppingCart,
  Instagram,
  Facebook,
  LogOut,
  Truck,
  ShieldCheck,
  PackageSearch,
  ArrowRight,
  Store,
  CloudSun,
  Heart,
  Bell,
  BookOpen,
  UserCircle,
  Wheat,
  Ticket,
} from "lucide-react";
import { whatsappContactUrl, PHONE_DISPLAY } from "@/lib/whatsapp";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SearchAutocomplete } from "@/components/SearchAutocomplete";
import { SeletorIdioma } from "@/components/SeletorIdioma";
import { useT } from "@/lib/idioma";
import { useSegment } from "@/components/SegmentContext";
import { AUTOMOTIVA_ATIVA } from "@/lib/linhas";
import { useQuery } from "@tanstack/react-query";
import { getSessionFn } from "@/lib/user-auth";
import { SinoNotificacoes } from "@/components/SinoNotificacoes";
import { abrirFotoPieza } from "@/components/FotoPieza";
import { useCart } from "@/components/CartContext";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import {
  MONTADORAS,
  MONTADORAS_CAMINHAO,
  SUBCATEGORIAS_COLHEITADEIRA,
  COLHEITADEIRA_PAI,
  INSTAGRAM_URL,
  FACEBOOK_URL,
} from "@/lib/navegacao";
import { useCategoriasLoja, categoriaRotulo } from "@/hooks/use-categorias-loja";
import { caminhoesAtivaFn } from "@/lib/caminhoes";
import { cn } from "@/lib/utils";

// Avisos da faixa superior (trocam sozinhos)
const AVISOS = {
  es: [
    { icon: ShieldCheck, texto: "Distribuidores de repuestos agrícolas en Uruguay" },
    { icon: Truck, texto: "Cotizá por WhatsApp con el código de la pieza" },
    { icon: MessageCircle, texto: `Cotización rápida por WhatsApp · ${PHONE_DISPLAY}` },
    { icon: ShieldCheck, texto: "Repuestos para Massey, Valtra, John Deere, New Holland y más" },
    { icon: PackageSearch, texto: "Buscá por el código original de la pieza" },
  ],
  pt: [
    { icon: ShieldCheck, texto: "Peças agrícolas para RS, SC e PR" },
    { icon: Truck, texto: "Enviamos para todo o RS, SC e PR por Correios ou transportadora" },
    { icon: MessageCircle, texto: `Orçamento rápido pelo WhatsApp · ${PHONE_DISPLAY}` },
    { icon: ShieldCheck, texto: "Peças para Massey, Valtra, John Deere, New Holland e mais" },
    { icon: PackageSearch, texto: "Busque pelo código original da peça" },
  ],
};

// Header fixo e dinâmico. É `fixed` (não `sticky`) com um espaçador de altura constante:
// assim recolher partes do header não empurra a página. Com `sticky`, o encolhimento
// movia o conteúdo, o navegador via isso como rolagem e o header abria e fechava sem parar.
// A altura atual fica em --altura-header (usada pela barra de filtros da loja e pelas âncoras).
//
// - faixa de avisos e "mais buscados" recolhem ao sair do topo;
// - a barra de categorias some ao rolar para baixo e volta ao rolar para cima;
// - no celular, a navegação principal fica na barra inferior (MobileTabBar).
export function SiteHeader() {
  const { segment, setSegment } = useSegment();
  const { scrolled, hidden } = useScrollDirection();
  const categorias = useCategoriasLoja();
  const { t, idioma, href } = useT();
  // Campanha com tema black (Black Friday): header preto e dourado + barra de contagem no topo
  const campanha = useCampanha();
  const black = campanha?.tema === "black";

  const headerRef = useRef<HTMLElement>(null);
  const [alturaTopo, setAlturaTopo] = useState<number | null>(null);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    let ultima = -1;
    let espera: ReturnType<typeof setTimeout> | undefined;
    const medir = () => {
      const h = el.offsetHeight;
      // Grava só quando muda: cada escrita na variável do <html> recalcula o estilo da página
      // inteira, e durante a animação do header isso acontecia a cada quadro (travadas).
      if (h !== ultima) {
        ultima = h;
        document.documentElement.style.setProperty("--altura-header", `${h}px`);
      }
      // O espaçador usa a altura do header aberto (medida no topo da página)
      if (window.scrollY <= 8) setAlturaTopo((a) => (a === h ? a : h));
    };
    // Espera a animação de abrir/recolher (300ms) terminar antes de medir
    const ro = new ResizeObserver(() => {
      clearTimeout(espera);
      espera = setTimeout(medir, 320);
    });
    ro.observe(el);
    medir();
    return () => {
      ro.disconnect();
      clearTimeout(espera);
    };
  }, []);

  // Faixa de avisos rotativa
  const lista = AVISOS[idioma];
  const [aviso, setAviso] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setAviso((i) => (i + 1) % lista.length), 4500);
    return () => clearInterval(t);
  }, [lista.length]);

  // Atalho "/" foca a busca (fora de campos de texto)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (e.key !== "/" || /INPUT|TEXTAREA|SELECT/.test(alvo.tagName) || alvo.isContentEditable)
        return;
      const campo = document.querySelector<HTMLInputElement>("#busca-header input");
      if (campo) {
        e.preventDefault();
        campo.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { data: user } = useQuery({
    queryKey: ["auth_session"],
    queryFn: () => getSessionFn(),
  });
  const { data: cam } = useQuery({ queryKey: ["cam-ativa"], queryFn: () => caminhoesAtivaFn() });

  const { items, setIsCartOpen } = useCart();
  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const isAgricola = segment === "AGRICOLA";
  const Aviso = lista[aviso];

  const acao =
    "flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-left outline-none transition hover:bg-white/10";
  const icone =
    "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15";

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          "fixed inset-x-0 top-0 z-50 w-full text-white pt-safe transition-shadow duration-300",
          black
            ? "bg-gradient-to-r from-black via-zinc-950 to-zinc-900"
            : "bg-gradient-to-br from-[#05150d] via-emerald-950 to-[#0a3a24]",
          scrolled && "shadow-xl shadow-black/25",
        )}
      >
        {/* Textura tecnológica: grade sutil + brilho. Contêiner próprio com overflow-hidden:
            o brilho passava da borda no celular, e o header em si não pode cortar (a lista de
            sugestões da busca sai dele). */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:28px_28px]" />
          <div
            className={cn(
              "absolute -top-24 left-1/3 h-48 w-96 max-w-[60vw] rounded-full blur-3xl",
              black ? "bg-[#f2c94c]/15" : "bg-emerald-500/12",
            )}
          />
        </div>

        {/* Contador da campanha: só no desktop. No celular deixa o topo enxuto. */}
        <div className="hidden md:block">
          <BarraCampanha />
        </div>

        {/* Faixa de avisos: só no desktop. No celular o topo fica só com logo, busca e carrinho. */}
        <div
          className={cn(
            "relative hidden overflow-hidden border-b border-white/10 bg-black/25 text-[12px] font-medium text-white/85 transition-[max-height,border-color] duration-300 md:block",
            scrolled ? "max-h-0 border-transparent" : "max-h-10",
          )}
        >
          <div className="mx-auto flex h-8 max-w-7xl items-center justify-between gap-4 px-3 md:h-9 md:px-4">
            <div
              key={aviso}
              className="flex min-w-0 items-center gap-2 animate-in fade-in slide-in-from-bottom-1 duration-500"
            >
              <Aviso.icon className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
              <span className="truncate">{Aviso.texto}</span>
            </div>
            <div className="hidden shrink-0 items-center gap-4 md:flex">
              <SeletorIdioma />
              {INSTAGRAM_URL && (
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Instagram"
                >
                  <Instagram className="h-4 w-4 hover:text-white" />
                </a>
              )}
              {FACEBOOK_URL && (
                <a
                  href={FACEBOOK_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Facebook"
                >
                  <Facebook className="h-4 w-4 hover:text-white" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Barra principal: logo, busca e ações */}
        <div
          className={cn(
            "relative mx-auto flex max-w-7xl items-center gap-3 px-3 md:gap-6 md:px-4",
            scrolled ? "py-2" : "py-2.5 md:py-4",
          )}
        >
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-3"
            aria-label={t("AGRO PARTS — inicio", "AGRO PARTS — início")}
          >
            <div className="rounded-2xl bg-white p-1 shadow-lg shadow-emerald-950/40 ring-1 ring-white/40 transition group-hover:scale-105">
              <img
                src="/logo-96.webp"
                alt=""
                width={48}
                height={48}
                className="h-9 w-9 md:h-12 md:w-12"
              />
            </div>
            <div className="hidden flex-col leading-none md:flex">
              <span className="text-lg font-extrabold tracking-tight lg:text-xl">AGRO PARTS</span>
              <span className="mt-0.5 bg-gradient-to-r from-accent to-amber-200 bg-clip-text text-[11px] font-bold tracking-[0.18em] text-transparent lg:text-xs">
                {t("REPUESTOS AGRÍCOLAS", "PEÇAS AGRÍCOLAS")}
              </span>
            </div>
          </Link>

          <div className="min-w-0 flex-1">
            <div id="busca-header" className="relative mx-auto md:max-w-2xl">
              <SearchAutocomplete
                segment={segment}
                placeholder={t(
                  "Buscá por código o nombre de la pieza…",
                  "Busque por código ou nome da peça…",
                )}
                inputClassName="h-10 md:h-12 rounded-full border-0 bg-white text-zinc-900 text-base pl-11 md:pr-14 shadow-lg shadow-emerald-950/30 ring-1 ring-white/30 placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-accent"
              />
              <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-400 md:block">
                /
              </kbd>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 md:gap-2">
            {AUTOMOTIVA_ATIVA && (
              <button
                onClick={() => setSegment(isAgricola ? "AUTOMOTIVA" : "AGRICOLA")}
                className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold hover:bg-white/10 md:flex"
              >
                {isAgricola ? <Car className="h-5 w-5" /> : <Tractor className="h-5 w-5" />}
                {isAgricola ? "Agrícola" : "Automotiva"}
              </button>
            )}

            {/* Foto da peça (quem não sabe o código) */}
            <button type="button" onClick={abrirFotoPieza} className={cn(acao, "hidden lg:flex")}>
              <span className={icone}>
                <Camera className="h-5 w-5" />
              </span>
              <span className="hidden leading-tight xl:block">
                <span className="block text-[11px] text-white/65">
                  {t("¿Sin código?", "Sem código?")}
                </span>
                <span className="block text-sm font-semibold">{t("Mandá foto", "Mande foto")}</span>
              </span>
            </button>

            {/* Cotação pelo WhatsApp (desktop) */}
            <a
              href={whatsappContactUrl(
                t("¡Hola! Quiero cotizar repuestos.", "Olá! Quero fazer um orçamento de peças."),
              )}
              target="_blank"
              rel="noreferrer noopener"
              className={cn(acao, "hidden xl:flex")}
            >
              <span className={cn(icone, "bg-[#25D366]/90 ring-[#25D366]/40")}>
                <MessageCircle className="h-5 w-5" />
              </span>
              <span className="leading-tight">
                <span className="block text-[11px] text-white/65">
                  {t("Cotización", "Orçamento")}
                </span>
                <span className="block text-sm font-semibold">WhatsApp</span>
              </span>
            </a>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className={cn(acao, "hidden cursor-pointer md:flex")}>
                  <span className={icone}>
                    <span className="text-sm font-bold">{user.nome.charAt(0).toUpperCase()}</span>
                  </span>
                  <span className="hidden leading-tight lg:block">
                    <span className="block text-[11px] text-white/65">
                      {t("Hola", "Olá")}
                      {user.nome.trim() ? `, ${user.nome.trim().split(" ")[0]}` : ""}
                    </span>
                    <span className="flex items-center gap-1 text-sm font-semibold">
                      {t("Mi cuenta", "Minha conta")}{" "}
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                    </span>
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-200/70" />

                  {/* Cuenta */}
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/cuenta" className="flex items-center gap-2.5">
                      <UserCircle className="h-4 w-4 text-muted-foreground" />
                      {t("Mi cuenta", "Minha conta")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/panel" className="flex items-center gap-2.5">
                      <Store className="h-4 w-4 text-muted-foreground" />
                      {user.role === "EMPRESA"
                        ? t("Mi tienda", "Minha loja")
                        : t("Vender máquinas", "Vender máquinas")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/favoritos" className="flex items-center gap-2.5">
                      <Heart className="h-4 w-4 text-muted-foreground" />
                      {t("Mis favoritos", "Meus favoritos")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/cupones" className="flex items-center gap-2.5">
                      <Ticket className="h-4 w-4 text-muted-foreground" />
                      {t("Mis cupones", "Meus cupons")}
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-slate-200/70" />

                  {/* Notificaciones */}
                  <DropdownMenuLabel className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
                    {t("Notificaciones", "Notificações")}
                  </DropdownMenuLabel>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/alertas" className="flex items-center gap-2.5">
                      <Bell className="h-4 w-4 text-muted-foreground" />
                      {t("Mis alertas", "Meus alertas")}
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-slate-200/70" />

                  {/* Recursos */}
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/catalogos" className="flex items-center gap-2.5">
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                      {t("Catálogos (PDF)", "Catálogos (PDF)")}
                    </Link>
                  </DropdownMenuItem>
                  {user.role === "ADMIN" && (
                    <DropdownMenuItem asChild className="cursor-pointer">
                      <Link to="/admin" className="flex items-center gap-2.5">
                        <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                        {t("Panel de administración", "Painel de administração")}
                      </Link>
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuSeparator className="bg-slate-200/70" />
                  <DropdownMenuItem
                    onClick={async () => {
                      await fetch("/api/auth/logout", { method: "POST" });
                      window.location.href = href("/");
                    }}
                    className="cursor-pointer gap-2.5 text-red-600 focus:text-red-700"
                  >
                    <LogOut className="h-4 w-4" /> {t("Salir", "Sair")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/login" className={cn(acao, "hidden md:flex")}>
                <span className={icone}>
                  <User className="h-5 w-5" />
                </span>
                <span className="hidden leading-tight lg:block">
                  <span className="block text-[11px] text-white/65">
                    {t("Bienvenido", "Bem-vindo")}
                  </span>
                  <span className="block text-sm font-semibold">{t("Ingresar", "Entrar")}</span>
                </span>
              </Link>
            )}

            {user && <SinoNotificacoes />}

            <button
              onClick={() => setIsCartOpen(true)}
              aria-label={t(
                `Carrito con ${cartItemCount} ítems`,
                `Carrinho com ${cartItemCount} itens`,
              )}
              className={cn(acao, "px-1 active:scale-95 md:px-2")}
            >
              <span className={cn(icone, "bg-transparent ring-0 md:bg-white/10 md:ring-1")}>
                <ShoppingCart className="h-6 w-6 md:h-5 md:w-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-zinc-900 ring-2 ring-emerald-950">
                    {cartItemCount}
                  </span>
                )}
              </span>
              <span className="hidden leading-tight lg:block">
                <span className="block text-[11px] text-white/65">{t("Carrito", "Carrinho")}</span>
                <span className="block text-sm font-semibold">
                  {cartItemCount} {cartItemCount === 1 ? t("ítem", "item") : t("ítems", "itens")}
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Categorias: só no desktop (menu). No celular ficam na aba "Categorías" da barra
            inferior, deixando o topo só com logo, busca e carrinho. Recolhe ao rolar. */}
        <nav
          aria-label={t("Categorías", "Categorias")}
          className={cn(
            "relative hidden overflow-hidden transition-[max-height,opacity] duration-300 md:block",
            hidden ? "max-h-0 opacity-0" : "max-h-14 opacity-100",
          )}
        >
          {/* Celular */}
          <div className="scrollbar-none flex gap-2 overflow-x-auto px-3 pb-2.5 md:hidden">
            {categorias.map((c) => (
              <Link
                key={c.nome}
                to="/loja"
                search={{ linha: "AGRICOLA", categoria: c.nome } as never}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[13px] font-medium ring-1 ring-white/10 active:scale-95 active:bg-white/25"
              >
                <c.icon className="h-3.5 w-3.5 text-emerald-300" />
                {c.curto}
              </Link>
            ))}
          </div>

          {/* Desktop */}
          <div className="border-t border-white/[0.08] bg-[#04120b]/60 backdrop-blur-sm">
            <div className="mx-auto hidden h-11 max-w-7xl items-center gap-1 whitespace-nowrap px-4 text-sm font-medium md:flex">
              <DropdownMenu>
                <DropdownMenuTrigger className="flex h-8 cursor-pointer items-center gap-2 rounded-lg bg-accent px-3 font-semibold text-zinc-900 shadow outline-none transition hover:brightness-95">
                  <LayoutGrid className="h-4 w-4" /> {t("Categorías", "Categorias")}
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[640px] p-0">
                  <div className="grid grid-cols-[1.6fr_1fr]">
                    <div className="p-3">
                      <DropdownMenuLabel>{t("Categorías", "Categorias")}</DropdownMenuLabel>
                      <div className="grid grid-cols-2 gap-1">
                        {categorias.map((c) => (
                          <DropdownMenuItem
                            key={c.nome}
                            asChild
                            className="cursor-pointer gap-3 py-2"
                          >
                            <Link
                              to="/loja"
                              search={{ linha: "AGRICOLA", categoria: c.nome } as never}
                            >
                              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <c.icon className="h-4 w-4" />
                              </span>
                              <span className="text-[13px] leading-tight">{c.rotulo}</span>
                            </Link>
                          </DropdownMenuItem>
                        ))}
                      </div>
                    </div>
                    <div className="border-l bg-muted/40 p-3">
                      <DropdownMenuLabel>
                        {t("Marcas de tractor", "Marcas de trator")}
                      </DropdownMenuLabel>
                      {MONTADORAS.map((m) => (
                        <DropdownMenuItem key={m} asChild className="cursor-pointer gap-2 py-1.5">
                          <Link to="/loja" search={{ linha: "AGRICOLA", marca: m } as never}>
                            <Tractor className="h-4 w-4 text-primary" /> {m}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer font-semibold text-primary"
                      >
                        <Link to="/loja">
                          {t("Ver todo el catálogo", "Ver todo o catálogo")}{" "}
                          <ArrowRight className="ml-1 h-4 w-4" />
                        </Link>
                      </DropdownMenuItem>
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Colheitadeiras: peças da colheitadeira por subcategoria */}
              <DropdownMenu>
                <DropdownMenuTrigger className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 font-medium text-white/90 outline-none transition hover:bg-white/10">
                  <Wheat className="h-4 w-4 text-emerald-300" />
                  {t("Cosechadoras", "Colheitadeiras")}
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[440px] p-3">
                  <DropdownMenuLabel>
                    {t("Repuestos de cosechadora", "Peças de colheitadeira")}
                  </DropdownMenuLabel>
                  <div className="grid grid-cols-2 gap-0.5">
                    {SUBCATEGORIAS_COLHEITADEIRA.map((c) => (
                      <DropdownMenuItem
                        key={c}
                        asChild
                        className="cursor-pointer gap-2 py-1.5 text-[13px]"
                      >
                        <Link to="/loja" search={{ linha: "AGRICOLA", categoria: c } as never}>
                          <Wheat className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                          <span className="truncate">{categoriaRotulo(c, idioma)}</span>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="cursor-pointer font-semibold text-primary">
                    <Link
                      to="/loja"
                      search={{ linha: "AGRICOLA", categoria: COLHEITADEIRA_PAI } as never}
                    >
                      {t("Ver todas las cosechadoras", "Ver todas as colheitadeiras")}
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Caminhões: peças de caminhão por marca (linha CAMINHOES) */}
              {cam?.ativa && (
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 font-medium text-white/90 outline-none transition hover:bg-white/10">
                    <Truck className="h-4 w-4 text-emerald-300" />
                    {t("Camiones", "Caminhões")}
                    <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-64 p-3">
                    <DropdownMenuLabel>
                      {t("Repuestos de camión por marca", "Peças de caminhão por marca")}
                    </DropdownMenuLabel>
                    {MONTADORAS_CAMINHAO.map((m) => (
                      <DropdownMenuItem key={m} asChild className="cursor-pointer gap-2 py-1.5">
                        <Link to="/loja" search={{ linha: "CAMINHOES", marca: m } as never}>
                          <Truck className="h-4 w-4 text-primary" /> {m.replace(" // ", "/")}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="cursor-pointer font-semibold text-primary">
                      <Link to="/loja" search={{ linha: "CAMINHOES" } as never}>
                        {t("Ver todos los repuestos de camión", "Ver todas as peças de caminhão")}
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* Separador entre o catálogo de peças e o marketplace */}
              <div aria-hidden className="mx-1.5 h-5 w-px bg-white/15" />

              {/* Marketplace: vitrine de máquinas (ao lado de Categorías) */}
              <Link
                to="/marketplace"
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold text-white transition hover:bg-white/10"
              >
                <Store className="h-4 w-4 text-emerald-300" /> Marketplace
                <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-bold leading-none text-[#06321b]">
                  {t("NUEVO", "NOVO")}
                </span>
              </Link>

              <div className="flex-1" />
              <Link
                to="/clima"
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-white/85 transition hover:bg-white/10 hover:text-white"
              >
                <CloudSun className="h-4 w-4 text-emerald-300" /> {t("Clima", "Clima")}
              </Link>
              {idioma === "es" && (
                <Link
                  to="/exportacion"
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-white/85 transition hover:bg-white/10 hover:text-white"
                >
                  <Truck className="h-3.5 w-3.5 text-emerald-300" /> Exportación
                </Link>
              )}
              <Link
                to="/cotizar"
                className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 font-bold text-[#06321b] transition hover:bg-amber-300"
              >
                <MessageCircle className="h-3.5 w-3.5" />{" "}
                {t("Cotizá con nosotros", "Peça seu orçamento")}
              </Link>
            </div>
          </div>
        </nav>

        {/* Linha de luz na base */}
        {/* Anima por transform (só a placa de vídeo trabalha); animar background-position
            repintava o header inteiro a cada quadro */}
        <div aria-hidden className="h-[2px] w-full overflow-hidden">
          <div className="animate-brilho h-full w-[200%] bg-[linear-gradient(90deg,transparent,var(--color-emerald-300),var(--accent),var(--color-emerald-300),transparent)] bg-[length:50%_100%] bg-repeat-x" />
        </div>
      </header>
      {/* Ocupa o lugar do header no fluxo da página, sempre com a mesma altura */}
      <div
        aria-hidden
        className={alturaTopo ? undefined : "h-[112px] md:h-[188px]"}
        style={alturaTopo ? { height: alturaTopo } : undefined}
      />
    </>
  );
}
