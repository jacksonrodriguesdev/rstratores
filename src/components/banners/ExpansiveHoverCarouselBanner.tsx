// Carrossel Expansivo (port de ExpansiveHoverCarouselBanner.vue do Avenida, sem Swiper):
// container claro com título e rolagem horizontal de produtos que destacam no hover.
import { txt } from "../../lib/banners/tipos";
import { str, type BannerCompProps } from "./_util";
import { ProdutoCard } from "./ProdutoCard";
import { useProdutosDoBanner } from "./useProdutos";

export function ExpansiveHoverCarouselBanner({ data, idioma }: BannerCompProps) {
  const title = txt(data, "title", idioma);
  const titleColor = str(data.title_color) || "#1f2937";
  const bg = str(data.background_color) || "#ffffff";
  const { data: produtos = [], isLoading } = useProdutosDoBanner(data);

  if (!isLoading && produtos.length === 0) return null;

  return (
    <div className="rounded-lg py-6 shadow-sm" style={{ backgroundColor: bg }}>
      {title ? (
        <div className="mb-6 px-6">
          <h2 className="text-2xl tracking-tight" style={{ color: titleColor }}>
            {title}
          </h2>
        </div>
      ) : null}
      <div className="flex gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:thin]">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-52 shrink-0 md:w-56">
                <div className="aspect-[3/4] animate-pulse rounded-xl bg-zinc-100" />
              </div>
            ))
          : produtos.map((p) => (
              <div key={p.sku} className="w-52 shrink-0 md:w-56">
                <ProdutoCard p={p} idioma={idioma} />
              </div>
            ))}
      </div>
    </div>
  );
}
