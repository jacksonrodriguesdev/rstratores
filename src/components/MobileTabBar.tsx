import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Camera,
  Home,
  LayoutGrid,
  MessageCircle,
  Store,
  User,
  Tractor,
  Truck,
  LogOut,
  Heart,
  Bell,
  UserCircle,
  BookOpen,
  Ticket,
} from "lucide-react";
import { caminhoesAtivaFn } from "@/lib/caminhoes";
import { abrirFotoPieza } from "@/components/FotoPieza";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { getSessionFn } from "@/lib/user-auth";
import { whatsappContactUrl } from "@/lib/whatsapp";
import { MONTADORAS } from "@/lib/navegacao";
import { useCategoriasLoja } from "@/hooks/use-categorias-loja";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/idioma";
import { SeletorIdioma } from "@/components/SeletorIdioma";

// Barra de navegação inferior no celular, como em aplicativo.
// Não aparece no admin nem em telas a partir de md (desktop usa o header).
export function MobileTabBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [sheet, setSheet] = useState<"categorias" | "conta" | null>(null);
  const { data: user } = useQuery({ queryKey: ["auth_session"], queryFn: () => getSessionFn() });
  const categorias = useCategoriasLoja();
  const { data: cam } = useQuery({ queryKey: ["cam-ativa"], queryFn: () => caminhoesAtivaFn() });
  const { t, href } = useT();
  const MONTADORAS_CAMINHAO = [
    "MERCEDES-BENZ",
    "SCANIA",
    "VOLVO",
    "VOLKSWAGEN // MAN",
    "IVECO",
    "FORD",
    "DAF",
  ];

  if (pathname.startsWith("/admin") || pathname.startsWith("/catalogos/ver/")) return null;

  // Barra inferior minimalista: 5 abas planas iguais, ícones finos, aba ativa com um traço
  // sutil e cor primária. A ação de cotação se destaca só pela cor (verde WhatsApp).
  const tab =
    "relative flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium tracking-tight text-zinc-400 transition-colors active:text-primary";
  const ativo = "text-primary";
  const traco = "absolute inset-x-0 top-0 mx-auto h-0.5 w-7 rounded-full bg-primary";
  const inicioAtivo = pathname === "/";
  const categoriasAtivo = sheet === "categorias" || pathname.startsWith("/loja");
  const contaAtivo = sheet === "conta";

  return (
    <>
      {/* Espaço no fim da página para a barra não cobrir o rodapé */}
      <div className="h-[calc(var(--barra-inferior)+1rem)] md:hidden" aria-hidden />
      <nav
        aria-label={t("Navegación principal", "Navegação principal")}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-200/80 bg-white/95 pb-safe backdrop-blur-md md:hidden"
      >
        <div className="flex h-16 items-stretch">
          <Link to="/" className={cn(tab, inicioAtivo && ativo)}>
            {inicioAtivo && <span className={traco} />}
            <Home className="h-[22px] w-[22px]" strokeWidth={1.75} />
            {t("Inicio", "Início")}
          </Link>
          <button
            onClick={() => setSheet("categorias")}
            className={cn(tab, categoriasAtivo && ativo)}
          >
            {categoriasAtivo && <span className={traco} />}
            <LayoutGrid className="h-[22px] w-[22px]" strokeWidth={1.75} />
            {t("Categorías", "Categorias")}
          </button>

          {/* Ação principal: cotação pelo WhatsApp. Plana e minimalista, destacada só pela cor. */}
          <a
            href={whatsappContactUrl(
              t("¡Hola! Quiero cotizar repuestos.", "Olá! Quero fazer um orçamento de peças."),
            )}
            target="_blank"
            rel="noreferrer noopener"
            className={cn(tab, "font-semibold text-[#128C4B] active:text-[#128C4B]")}
          >
            <MessageCircle className="h-[22px] w-[22px]" strokeWidth={1.75} />
            {t("Cotizar", "Orçamento")}
          </a>

          <Link to="/marketplace" className={cn(tab, pathname.startsWith("/marketplace") && ativo)}>
            {pathname.startsWith("/marketplace") && <span className={traco} />}
            <Store className="h-[22px] w-[22px]" strokeWidth={1.75} />
            Marketplace
          </Link>
          {user ? (
            <button onClick={() => setSheet("conta")} className={cn(tab, contaAtivo && ativo)}>
              {contaAtivo && <span className={traco} />}
              <User className="h-[22px] w-[22px]" strokeWidth={1.75} />
              {t("Cuenta", "Conta")}
            </button>
          ) : (
            <Link to="/login" className={cn(tab, pathname === "/login" && ativo)}>
              {pathname === "/login" && <span className={traco} />}
              <User className="h-[22px] w-[22px]" strokeWidth={1.75} />
              {t("Ingresar", "Entrar")}
            </Link>
          )}
        </div>
      </nav>

      <Sheet open={sheet === "categorias"} onOpenChange={(o) => setSheet(o ? "categorias" : null)}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-3xl pb-safe">
          <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-zinc-200" />
          <SheetHeader>
            <SheetTitle>{t("Categorías", "Categorias")}</SheetTitle>
          </SheetHeader>
          <SeletorIdioma variante="clara" className="justify-center pb-2" />
          <button
            type="button"
            onClick={() => {
              setSheet(null);
              abrirFotoPieza();
            }}
            className="mx-4 mb-3 flex w-[calc(100%-2rem)] items-center gap-3 rounded-2xl bg-primary/10 p-3 text-left active:scale-[0.98]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
              <Camera className="h-5 w-5" />
            </span>
            <span className="text-sm">
              <b className="block text-zinc-900">
                {t("¿No sabés el código?", "Não sabe o código?")}
              </b>
              <span className="text-zinc-600">
                {t("Mandá una foto de la pieza", "Mande uma foto da peça")}
              </span>
            </span>
          </button>
          <div className="grid grid-cols-3 gap-2 px-4">
            {categorias.map((c) => (
              <Link
                key={c.nome}
                to="/loja"
                search={{ linha: "AGRICOLA", categoria: c.nome } as never}
                onClick={() => setSheet(null)}
                className="flex flex-col items-center gap-2 rounded-2xl bg-zinc-50 p-3 text-center text-xs font-medium text-zinc-700 active:scale-95 active:bg-primary/10"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <c.icon className="h-5 w-5" />
                </span>
                {c.curto}
              </Link>
            ))}
          </div>

          <h3 className="mt-6 px-4 text-sm font-semibold text-zinc-900">
            {t("Marcas de tractor", "Marcas de trator")}
          </h3>
          <div className="scrollbar-none mt-2 flex gap-2 overflow-x-auto px-4">
            {MONTADORAS.map((m) => (
              <Link
                key={m}
                to="/loja"
                search={{ linha: "AGRICOLA", marca: m } as never}
                onClick={() => setSheet(null)}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-700 active:scale-95"
              >
                <Tractor className="h-4 w-4 text-primary" /> {m}
              </Link>
            ))}
          </div>

          {cam?.ativa && (
            <>
              <h3 className="mt-6 flex items-center gap-1.5 px-4 text-sm font-semibold text-zinc-900">
                <Truck className="h-4 w-4 text-primary" /> {t("Camiones", "Caminhões")}
              </h3>
              <div className="scrollbar-none mt-2 flex gap-2 overflow-x-auto px-4">
                {MONTADORAS_CAMINHAO.map((m) => (
                  <Link
                    key={m}
                    to="/loja"
                    search={{ linha: "CAMINHOES", marca: m } as never}
                    onClick={() => setSheet(null)}
                    className="flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-700 active:scale-95"
                  >
                    <Truck className="h-4 w-4 text-primary" /> {m.replace(" // ", "/")}
                  </Link>
                ))}
              </div>
              <div className="mt-3 px-4">
                <Link
                  to="/loja"
                  search={{ linha: "CAMINHOES" } as never}
                  onClick={() => setSheet(null)}
                  className="block rounded-xl border border-primary/30 bg-primary/5 py-2.5 text-center text-sm font-semibold text-primary active:scale-95"
                >
                  {t("Ver repuestos de camión", "Ver peças de caminhão")}
                </Link>
              </div>
            </>
          )}

          <div className="mt-6 px-4 pb-4">
            <Link
              to="/loja"
              onClick={() => setSheet(null)}
              className="block rounded-xl bg-primary py-3 text-center text-sm font-semibold text-white active:scale-95"
            >
              {t("Ver todo el catálogo", "Ver todo o catálogo")}
            </Link>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={sheet === "conta"} onOpenChange={(o) => setSheet(o ? "conta" : null)}>
        <SheetContent side="bottom" className="rounded-t-3xl pb-safe">
          <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-zinc-200" />
          <SheetHeader>
            <SheetTitle>
              {t("Hola", "Olá")}
              {user?.nome.trim() ? `, ${user.nome.trim().split(" ")[0]}` : ""}
            </SheetTitle>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </SheetHeader>
          <div className="flex flex-col gap-1.5 px-4 pb-4">
            {/* Cuenta */}
            <ItemConta to="/cuenta" icon={UserCircle} onClose={() => setSheet(null)}>
              {t("Mi perfil y datos", "Meu perfil e dados")}
            </ItemConta>
            <ItemConta to="/panel" icon={Store} onClose={() => setSheet(null)}>
              {user?.role === "EMPRESA"
                ? t("Mi tienda", "Minha loja")
                : t("Vender máquinas", "Vender máquinas")}
            </ItemConta>
            <ItemConta to="/favoritos" icon={Heart} onClose={() => setSheet(null)}>
              {t("Mis favoritos", "Meus favoritos")}
            </ItemConta>
            <ItemConta to="/cupones" icon={Ticket} onClose={() => setSheet(null)}>
              {t("Mis cupones", "Meus cupons")}
            </ItemConta>

            <div className="my-1 h-px bg-zinc-200/70" />
            <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              {t("Notificaciones", "Notificações")}
            </p>
            <ItemConta to="/alertas" icon={Bell} onClose={() => setSheet(null)}>
              {t("Mis alertas", "Meus alertas")}
            </ItemConta>

            <div className="my-1 h-px bg-zinc-200/70" />
            <ItemConta to="/catalogos" icon={BookOpen} onClose={() => setSheet(null)}>
              {t("Catálogos (PDF)", "Catálogos (PDF)")}
            </ItemConta>
            {user?.role === "ADMIN" && (
              <ItemConta to="/admin" icon={Store} onClose={() => setSheet(null)}>
                {t("Panel de administración", "Painel de administração")}
              </ItemConta>
            )}
            <button
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                window.location.href = href("/");
              }}
              className="mt-1 flex items-center gap-2.5 rounded-xl border border-red-100 px-4 py-3 text-sm font-medium text-red-600"
            >
              <LogOut className="h-4 w-4" /> {t("Cerrar sesión", "Sair da conta")}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function ItemConta({
  to,
  icon: Icon,
  onClose,
  children,
}: {
  to: string;
  icon: LucideIcon;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      to={to as never}
      onClick={onClose}
      className="flex items-center gap-2.5 rounded-xl border border-zinc-200 px-4 py-3 text-sm font-medium active:scale-[0.99]"
    >
      <Icon className="h-4 w-4 text-zinc-500" /> {children}
    </Link>
  );
}
