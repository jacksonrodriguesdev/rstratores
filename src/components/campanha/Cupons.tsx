// Cartões de cupom (página /cupones e página da campanha). Cupom "mistério": aparece bloqueado,
// com a contagem até ser revelado (ideia do Repuestos Avenida, que mostrava "MISTERIO").
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Copy, Check, Lock, MessageCircle, Truck, Wallet, Loader2 } from "lucide-react";
import { guardarCupomFn, type CupomPagina } from "@/lib/campanhas";
import { Contagem } from "@/components/campanha/Campanha";
import { useT } from "@/lib/idioma";
import { whatsappContactUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { podeResize, urlFoto, urlResize } from "@/lib/imagem-resize";

const moedaFmt = (v: number, m: string) =>
  m === "BRL"
    ? `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}`
    : `$U ${v.toLocaleString("es-UY")}`;

// Cada versão do site mostra só os cupons da sua moeda: R$ no português, $U no espanhol
export const cuponsDaMoeda = (cupons: CupomPagina[], idioma: "es" | "pt") =>
  cupons.filter((c) => (c.moeda === "BRL") === (idioma === "pt"));

export function CuponsLista({
  cupons,
  escuro,
  logado,
}: {
  cupons: CupomPagina[];
  escuro?: boolean;
  logado?: boolean;
}) {
  const { idioma } = useT();
  const daMoeda = cuponsDaMoeda(cupons, idioma);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {daMoeda.map((c, i) => (
        <CartaoCupom key={c.codigo ?? `m${i}`} c={c} escuro={escuro} logado={logado} />
      ))}
    </div>
  );
}

function CartaoCupom({
  c,
  escuro,
  logado,
}: {
  c: CupomPagina;
  escuro?: boolean;
  logado?: boolean;
}) {
  const { t, idioma } = useT();
  const [copiado, setCopiado] = useState(false);
  const [guardado, setGuardado] = useState(!!c.guardado);
  const [guardando, setGuardando] = useState(false);
  const guardar = async () => {
    setGuardando(true);
    try {
      await guardarCupomFn({ data: { codigo: c.codigo! } });
      setGuardado(true);
    } catch {
      /* silencioso: o cartão continua utilizável pelo WhatsApp/código */
    } finally {
      setGuardando(false);
    }
  };
  const misterio = !c.codigo;
  const desc = (idioma === "pt" ? c.descricao_pt || c.descricao : c.descricao) ?? "";
  const valor =
    c.tipo === "PERCENT"
      ? `-${c.valor}%`
      : c.tipo === "FRETE"
        ? t("Envío gratis", "Frete grátis")
        : c.valor
          ? `-${moedaFmt(c.valor, c.moeda)}`
          : "";
  return (
    <div
      className={cn(
        "relative flex overflow-hidden rounded-2xl ring-1",
        escuro
          ? "bg-zinc-900 text-white ring-[#f2c94c]/30"
          : "bg-white text-zinc-900 ring-black/10",
        c.esgotado && "opacity-50",
      )}
    >
      {/* lado do valor, com os "furos" de ticket */}
      <div
        className={cn(
          "relative flex w-28 shrink-0 flex-col items-center justify-center p-3 text-center",
          misterio ? "bg-black" : "bg-[#f2c94c] text-black",
        )}
      >
        {!misterio && c.imagem && (
          <img
            src={podeResize(c.imagem) ? urlResize(c.imagem, 240) : urlFoto(c.imagem)}
            alt=""
            aria-hidden
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        )}
        {misterio ? (
          <Lock className="h-8 w-8 text-[#f2c94c]" />
        ) : c.tipo === "FRETE" ? (
          <Truck className="relative h-8 w-8" />
        ) : (
          <span className="relative text-2xl font-black leading-none drop-shadow-sm">{valor}</span>
        )}
        <span
          aria-hidden
          className={cn(
            "absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full",
            escuro ? "bg-zinc-950" : "bg-zinc-100",
          )}
        />
      </div>
      <div className="min-w-0 flex-1 border-l-2 border-dashed border-current/20 p-4">
        {misterio ? (
          <>
            <p className="font-black uppercase tracking-wide text-[#f2c94c]">
              {t("Cupón misterioso", "Cupom misterioso")}
            </p>
            <p className="mt-1 text-sm opacity-80">{desc || t("Se revela en:", "Revelado em:")}</p>
            {c.revelar_em && (
              // Fundo preto: a contagem é dourada e some em cartão branco
              <div className="mt-2 inline-block rounded-xl bg-black p-1.5">
                <Contagem alvo={c.revelar_em} />
              </div>
            )}
          </>
        ) : (
          <>
            <p className="text-sm font-bold">
              {valor}
              {desc ? ` · ${desc}` : ""}
            </p>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(c.codigo!).catch(() => {});
                setCopiado(true);
                setTimeout(() => setCopiado(false), 2000);
              }}
              className={cn(
                "mt-2 flex w-full items-center justify-between rounded-lg border-2 border-dashed px-3 py-2 font-mono text-lg font-black tracking-widest",
                escuro ? "border-[#f2c94c]/50" : "border-zinc-300",
              )}
              aria-label={t("Copiar código", "Copiar código")}
            >
              {c.codigo}
              {copiado ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4 opacity-60" />
              )}
            </button>
            <p className="mt-2 text-xs opacity-70">
              {[
                c.minimo > 0 &&
                  `${t("Compra mínima", "Compra mínima")} ${moedaFmt(c.minimo, c.moeda)}`,
                c.fim &&
                  `${t("Vence", "Vence")} ${new Date(c.fim).toLocaleDateString(idioma === "pt" ? "pt-BR" : "es-UY")}`,
                c.esgotado && t("Agotado", "Esgotado"),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {/* Carteira de cupons: guardar para aplicar no link de pagamento */}
            {!c.esgotado &&
              (c.usado ? (
                <p className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-zinc-400">
                  <Check className="h-4 w-4" /> {t("Ya usado", "Já usado")}
                </p>
              ) : !logado ? (
                <Link
                  to="/login"
                  className={cn(
                    "mt-2 inline-flex items-center gap-1 text-sm font-bold hover:underline",
                    escuro ? "text-[#f2c94c]" : "text-primary",
                  )}
                >
                  <Wallet className="h-4 w-4" /> {t("Entrá para guardarlo", "Entre para guardar")}
                </Link>
              ) : guardado ? (
                <p
                  className={cn(
                    "mt-2 inline-flex items-center gap-1 text-sm font-bold",
                    escuro ? "text-[#f2c94c]" : "text-primary",
                  )}
                >
                  <Check className="h-4 w-4" /> {t("En tu billetera", "Na sua carteira")}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={guardar}
                  disabled={guardando}
                  className={cn(
                    "mt-2 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-bold",
                    escuro
                      ? "bg-[#f2c94c] text-black hover:bg-[#f2c94c]/90"
                      : "bg-primary text-primary-foreground hover:bg-primary/90",
                  )}
                >
                  {guardando ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Wallet className="h-4 w-4" />
                  )}
                  {t("Guardar en mi billetera", "Guardar na carteira")}
                </button>
              ))}
            {!c.esgotado && (
              <a
                href={whatsappContactUrl(
                  t(
                    `¡Hola! Quiero usar el cupón ${c.codigo} en mi pedido.`,
                    `Olá! Quero usar o cupom ${c.codigo} no meu pedido.`,
                  ),
                )}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-2 block text-sm font-bold text-[#25D366] hover:underline"
              >
                <MessageCircle className="mr-1 inline h-4 w-4" />{" "}
                {t("Usar por WhatsApp", "Usar pelo WhatsApp")}
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
}
