// Cards de Categorias (port de CategoryCardsBanner.vue do Avenida): grade de categorias da
// linha agrícola (imagem + nome + contagem), resolvidas do banco.
import { useQuery } from "@tanstack/react-query";
import { resolverCategoriasBanner } from "../../lib/banners/banners";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, num, str, type BannerCompProps } from "./_util";

export function CategoryCardsBanner({ data, idioma }: BannerCompProps) {
  const title = txt(data, "title", idioma);
  const titleColor = str(data.title_color) || "#111827";
  const limit = num(data.limit, 8);
  const { data: cats = [], isLoading } = useQuery({
    queryKey: ["banner-categorias", { limit, img: true }],
    queryFn: () => resolverCategoriasBanner({ data: { limit, somenteComImagem: true } }),
  });

  if (!isLoading && cats.length === 0) return null;

  return (
    <section className="w-full">
      {title ? (
        <h2 className="mb-5 text-2xl font-black" style={{ color: titleColor }}>
          {title}
        </h2>
      ) : null}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square animate-pulse rounded-xl bg-zinc-100" />
            ))
          : cats.map((c) => (
              <a
                key={c.id}
                href={linkBanner(c.link, idioma) ?? "#"}
                className="group flex flex-col items-center rounded-xl border border-zinc-100 bg-white p-4 text-center shadow-sm transition hover:shadow-md"
              >
                <div className="mb-3 flex h-24 w-24 items-center justify-center overflow-hidden">
                  {c.imagem ? (
                    <img
                      src={c.imagem}
                      alt={c.nome}
                      className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full rounded-full bg-zinc-100" />
                  )}
                </div>
                <span className="text-sm font-bold text-zinc-800">{c.nome}</span>
                {c.total > 0 ? (
                  <span className="mt-0.5 text-xs text-zinc-400">
                    {c.total} {idioma === "pt" ? "peças" : "repuestos"}
                  </span>
                ) : null}
              </a>
            ))}
      </div>
    </section>
  );
}
