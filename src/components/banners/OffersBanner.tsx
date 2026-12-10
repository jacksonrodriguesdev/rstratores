// Ofertas da Semana (port de offers.vue do Avenida): coluna com um produto em destaque +
// grade de ofertas à direita. Reusa o subsistema de catálogo.
import { txt } from "../../lib/banners/tipos";
import { str, type BannerCompProps } from "./_util";
import { ProdutoCard } from "./ProdutoCard";
import { useProdutosDoBanner } from "./useProdutos";

export function OffersBanner({ data, idioma }: BannerCompProps) {
  const destaqueTitulo =
    txt(data, "destaque_titulo", idioma) || (idioma === "pt" ? "Oferta do dia" : "Oferta del día");
  const listaTitulo =
    txt(data, "lista_titulo", idioma) || (idioma === "pt" ? "Ofertas" : "Ofertas");
  const destaqueCor = str(data.destaque_cor) || "#333333";
  const { data: produtos = [], isLoading } = useProdutosDoBanner(data);

  const destaque = produtos[0] ?? null;
  const resto = produtos.slice(1);

  if (!isLoading && produtos.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="hidden flex-col rounded-lg bg-white p-6 shadow-sm md:flex">
        <h2
          className="mb-6 text-[22px] font-bold leading-none tracking-tight"
          style={{ color: destaqueCor }}
        >
          {destaqueTitulo}
        </h2>
        {isLoading ? (
          <div className="h-[260px] w-full animate-pulse rounded-lg bg-zinc-100" />
        ) : destaque ? (
          <ProdutoCard p={destaque} idioma={idioma} />
        ) : null}
      </div>
      <div className="min-w-0 rounded-lg bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-[22px] font-bold leading-none tracking-tight text-zinc-800">
          {listaTitulo}
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-zinc-100" />
              ))
            : resto.map((p) => <ProdutoCard key={p.sku} p={p} idioma={idioma} />)}
        </div>
      </div>
    </div>
  );
}
