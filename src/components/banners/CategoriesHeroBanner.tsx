// Hero de Categorias (port de CategoriesHeroBanner.vue do Avenida): faixa com título e
// grandes mosaicos de categorias (imagem + nome sobreposto), resolvidas do banco.
import { useQuery } from "@tanstack/react-query";
import { resolverCategoriasBanner } from "../../lib/banners/banners";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, num, str, type BannerCompProps } from "./_util";

export function CategoriesHeroBanner({ data, idioma }: BannerCompProps) {
  const title = txt(data, "title", idioma);
  const subtitle = txt(data, "subtitle", idioma);
  const bg = str(data.bg_color) || "#f8fafc";
  const textColor = str(data.text_color) || "#111827";
  const limit = num(data.limit, 6);
  const { data: cats = [], isLoading } = useQuery({
    queryKey: ["banner-categorias", { limit, img: true, hero: true }],
    queryFn: () => resolverCategoriasBanner({ data: { limit, somenteComImagem: true } }),
  });

  if (!isLoading && cats.length === 0) return null;

  return (
    <section className="w-full py-10" style={{ backgroundColor: bg }}>
      <div className="mx-auto max-w-7xl px-4">
        {title ? (
          <h2 className="text-3xl font-black" style={{ color: textColor }}>
            {title}
          </h2>
        ) : null}
        {subtitle ? (
          <p className="mt-1 text-base opacity-80" style={{ color: textColor }}>
            {subtitle}
          </p>
        ) : null}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-xl bg-black/5" />
              ))
            : cats.map((c) => (
                <a
                  key={c.id}
                  href={linkBanner(c.link, idioma) ?? "#"}
                  className="group relative block h-40 overflow-hidden rounded-xl shadow-sm"
                >
                  {c.imagem ? (
                    <img
                      src={c.imagem}
                      alt={c.nome}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-zinc-200" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-4">
                    <span className="text-lg font-bold text-white">{c.nome}</span>
                    {c.total > 0 ? (
                      <span className="block text-xs text-white/80">
                        {c.total} {idioma === "pt" ? "peças" : "repuestos"}
                      </span>
                    ) : null}
                  </div>
                </a>
              ))}
        </div>
      </div>
    </section>
  );
}
