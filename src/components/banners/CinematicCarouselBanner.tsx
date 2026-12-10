// Carrossel Cinemático (port de CinematicCarouselBanner.vue do Avenida, sem Swiper): fundo
// escuro, título em degradê e rolagem horizontal de produtos do catálogo.
import { txt } from "../../lib/banners/tipos";
import { str, type BannerCompProps } from "./_util";
import { ProdutoCard } from "./ProdutoCard";
import { useProdutosDoBanner } from "./useProdutos";

export function CinematicCarouselBanner({ data, idioma }: BannerCompProps) {
  const title = txt(data, "title", idioma);
  const bg = str(data.bgColor) || "#111827";
  const { data: produtos = [], isLoading } = useProdutosDoBanner(data);

  if (!isLoading && produtos.length === 0) return null;

  return (
    <div className="w-full py-12" style={{ backgroundColor: bg }}>
      {title ? (
        <div className="mx-auto mb-6 max-w-2xl px-4 text-center">
          <h2 className="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-3xl font-extrabold text-transparent md:text-4xl">
            {title}
          </h2>
        </div>
      ) : null}
      <div className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 pb-4 [scrollbar-width:thin]">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-60 shrink-0 md:w-72">
                <div className="aspect-[3/4] animate-pulse rounded-xl bg-zinc-700/50" />
              </div>
            ))
          : produtos.map((p) => (
              <div key={p.sku} className="w-60 shrink-0 md:w-72">
                <ProdutoCard p={p} idioma={idioma} />
              </div>
            ))}
      </div>
    </div>
  );
}
