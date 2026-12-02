import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, Check } from "lucide-react";
import { ProductImage } from "@/components/ProductImage";
import { QuoteButton } from "@/components/QuoteButton";
import { PrecoTag, SeloOferta } from "@/components/PrecoTag";
import { useCart } from "@/components/CartContext";
import { useCampanha } from "@/components/campanha/Campanha";
import { Card } from "@/components/ui/card";
import { codigoExibicao, marcaExibicao, type Product } from "@/lib/products";
import { nomeProduto, nomePeca } from "@/lib/pecas-es";
import { useT } from "@/lib/idioma";
import { cn } from "@/lib/utils";

// Uma tira estilo "fita de advertência" (caution tape): blocos alternados amarelo/preto com o
// texto, e um brilho por cima para dar o efeito 3D de fita. Só desenho.
function TiraFita({
  texto,
  blocos = 14,
  className,
  style,
}: {
  texto: string;
  blocos?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn(
        "relative flex overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.45)] ring-1 ring-black/40",
        className,
      )}
      style={style}
    >
      {Array.from({ length: blocos }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "whitespace-nowrap px-2 font-black uppercase tracking-wider",
            i % 2 ? "bg-black text-white" : "bg-[#f2c94c] text-black",
          )}
        >
          {texto}
        </span>
      ))}
      {/* brilho da fita (claro em cima, escuro embaixo) */}
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 via-white/0 to-black/30" />
    </div>
  );
}

// Fita de advertência horizontal, com leve curvatura (efeito 3D), presa na borda de baixo do card.
export function FitaCruzada({ texto }: { texto: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-1 z-10 flex justify-center [perspective:340px]">
      <TiraFita
        texto={texto}
        blocos={16}
        className="w-[116%] py-[2px] text-[7px] md:text-[8px]"
        style={{ transform: "rotateX(24deg)", transformOrigin: "bottom center" }}
      />
    </div>
  );
}

// Tarja de fita no hero da campanha: duas fitas cruzando ao fundo (uma inclinada para cada lado).
export function FitaHero({ texto }: { texto: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <TiraFita
        texto={texto}
        blocos={20}
        className="absolute -left-[10%] top-6 w-[120%] -rotate-3 py-1 text-[11px] opacity-95 md:top-8 md:text-base"
      />
      <TiraFita
        texto={texto}
        blocos={20}
        className="absolute -left-[10%] bottom-6 w-[120%] rotate-3 py-1 text-[11px] opacity-95 md:bottom-8 md:text-base"
      />
    </div>
  );
}

// Cartão de peça da loja e das páginas /repuestos: foto, código, marca, preço e botão de cotação.
// prioridade: as primeiras peças da lista (aparecem sem rolar) baixam a foto na frente
export function CardLoja({ p, prioridade }: { p: Product; prioridade?: boolean }) {
  const { items, addItem } = useCart();
  const naCotacao = items.some((i) => i.sku === p.sku);
  const { t, idioma } = useT();
  const campanha = useCampanha();
  const nome = nomePeca(p, idioma);
  const marca = marcaExibicao(p);

  return (
    <Card className="group relative flex h-full flex-col overflow-hidden border-zinc-200/70 bg-white p-0 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.12)]">
      <Link
        to="/produto/$sku"
        params={{ sku: p.sku }}
        className="relative block aspect-square overflow-hidden bg-white p-3 md:p-4"
      >
        <ProductImage
          src={p.imagem_principal}
          alt={nome}
          marca={marca}
          prioridade={prioridade}
          className="object-contain mix-blend-multiply drop-shadow-sm transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <SeloOferta p={p} className="absolute left-2 top-2" />
        {campanha?.fase === "BLACK" && (
          <FitaCruzada texto={t("30% OFF EN AGRO", "30% OFF NA AGRO")} />
        )}
      </Link>
      {/* Agregar à cotação sem sair da lista */}
      <button
        onClick={() => {
          if (!naCotacao)
            addItem({
              sku: p.sku,
              codigo: codigoExibicao(p),
              name: p.nome,
              nameEs: nomeProduto(p),
              image: p.imagem_principal || undefined,
              quantity: 1,
            });
        }}
        aria-label={
          naCotacao
            ? t("Ya está en tu cotización", "Já está no seu orçamento")
            : t("Agregar a la cotización", "Adicionar ao orçamento")
        }
        title={
          naCotacao
            ? t("Ya está en tu cotización", "Já está no seu orçamento")
            : t("Agregar a la cotización", "Adicionar ao orçamento")
        }
        className={cn(
          "absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full shadow-md ring-1 transition active:scale-90",
          naCotacao
            ? "bg-primary text-white ring-primary"
            : "bg-white text-primary ring-zinc-200 hover:bg-primary hover:text-white",
        )}
      >
        {naCotacao ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      </button>
      <div className="flex flex-1 flex-col gap-2 border-t border-zinc-100 p-3 md:p-4">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="rounded-full border border-zinc-200/80 bg-zinc-100 px-2 py-0.5 text-[11px] font-bold tracking-wide text-zinc-500">
            Cód. {codigoExibicao(p)}
          </div>
          {marca && (
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary/90">
              {marca}
            </span>
          )}
        </div>
        <Link
          to="/produto/$sku"
          params={{ sku: p.sku }}
          className="mt-0.5 line-clamp-2 h-10 text-[14px] font-bold leading-5 text-zinc-800 transition-colors group-hover:text-primary md:text-[15px]"
        >
          {nome}
        </Link>
        <div className="mt-auto space-y-2 pt-2">
          <PrecoTag p={p} />
          <QuoteButton product={p} fullWidth />
        </div>
      </div>
    </Card>
  );
}
