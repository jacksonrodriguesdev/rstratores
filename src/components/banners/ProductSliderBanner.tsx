// Slider de Produtos (port de ProductSliderBanner.vue do Avenida): carrossel horizontal de
// produtos vindos do catálogo (ofertas, novidades, categoria, marca ou SKUs manuais).
import { useQuery } from "@tanstack/react-query";
import { resolverProdutosBanner } from "../../lib/banners/banners";
import type { FonteProduto } from "../../lib/banners/produtos.server";
import { txt } from "../../lib/banners/tipos";
import { num, str, type BannerCompProps } from "./_util";
import { ProdutoCard } from "./ProdutoCard";

export function ProductSliderBanner({ data, idioma }: BannerCompProps) {
  const fonte = (str(data.fonte) || "ofertas") as FonteProduto;
  const categoria = str(data.categoria) || null;
  const marca = str(data.marca) || null;
  const limit = num(data.limit, 12);
  const skus = str(data.skus_texto)
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const title = txt(data, "title", idioma);
  const bg = str(data.background_color) || "#ffffff";

  const params = { fonte, categoria, marca, skus, limit };
  const { data: produtos = [], isLoading } = useQuery({
    queryKey: ["banner-produtos", params],
    queryFn: () => resolverProdutosBanner({ data: params }),
  });

  if (!isLoading && produtos.length === 0) return null;

  const skeletons = Array.from({ length: Math.min(limit, 6) });

  return (
    <section style={{ backgroundColor: bg }} className="rounded-xl px-1 py-6">
      {title ? (
        <h2 className="mb-4 px-1 text-xl font-extrabold text-zinc-900 md:text-2xl">{title}</h2>
      ) : null}
      <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {isLoading
          ? skeletons.map((_, i) => (
              <div key={i} className="w-44 shrink-0 md:w-56">
                <div className="aspect-[3/4] animate-pulse rounded-xl bg-zinc-200/60" />
              </div>
            ))
          : produtos.map((p) => (
              <div key={p.sku} className="w-44 shrink-0 md:w-56">
                <ProdutoCard p={p} idioma={idioma} />
              </div>
            ))}
      </div>
    </section>
  );
}
