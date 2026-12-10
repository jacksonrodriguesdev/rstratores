// Carrossel de Stories (port de StoriesCarouselBanner.vue do Avenida, sem Swiper): fundo
// escuro e cards retrato estilo "stories" (imagem cheia, nome e preço sobrepostos).
import { precoDoPais, fmtUYU, fmtBRL } from "../../lib/precos";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, type BannerCompProps } from "./_util";
import { useProdutosDoBanner } from "./useProdutos";

export function StoriesCarouselBanner({ data, idioma }: BannerCompProps) {
  const title = txt(data, "title", idioma);
  const bg = str(data.bgColor) || "#000000";
  const { data: produtos = [], isLoading } = useProdutosDoBanner(data);
  const fmt = idioma === "pt" ? fmtBRL : fmtUYU;

  if (!isLoading && produtos.length === 0) return null;

  return (
    <div className="w-full py-12" style={{ backgroundColor: bg }}>
      {title ? (
        <div className="mx-auto mb-8 max-w-2xl px-4 text-center">
          <h2 className="text-2xl font-bold uppercase tracking-wide text-white">{title}</h2>
        </div>
      ) : null}
      <div className="mx-auto flex max-w-7xl gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:thin]">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-[480px] w-[280px] shrink-0 animate-pulse rounded-3xl bg-zinc-800"
              />
            ))
          : produtos.map((p) => {
              const nome = idioma === "pt" ? p.nome : p.nome_es || p.nome;
              const pr = precoDoPais(p.preco, idioma);
              const atual = idioma === "pt" ? pr?.brl : pr?.uyu;
              const de = idioma === "pt" ? pr?.deBrl : pr?.deUyu;
              return (
                <a
                  key={p.sku}
                  href={linkBanner(`/produto/${p.sku}`, idioma) ?? "#"}
                  className="group relative block h-[480px] w-[280px] shrink-0 overflow-hidden rounded-3xl bg-zinc-900 shadow-2xl"
                >
                  <div className="absolute inset-0 bg-white" />
                  {p.imagem ? (
                    <img
                      src={p.imagem}
                      alt={nome}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : null}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/10" />
                  <div className="absolute bottom-6 left-6 right-6 z-10 text-white">
                    {pr?.desconto ? (
                      <span className="mb-3 inline-block rounded bg-red-600 px-2 py-1 text-xs font-bold">
                        -{pr.desconto}%
                      </span>
                    ) : null}
                    <h3 className="mb-2 line-clamp-2 text-xl font-bold leading-tight">{nome}</h3>
                    {atual ? (
                      <div className="flex items-end gap-2">
                        {de && de > atual ? (
                          <span className="text-sm text-zinc-400 line-through">{fmt(de)}</span>
                        ) : null}
                        <span className="text-3xl font-black">{fmt(atual)}</span>
                      </div>
                    ) : (
                      <span className="text-sm font-semibold text-zinc-200">
                        {idioma === "pt" ? "Consultar preço" : "Consultar precio"}
                      </span>
                    )}
                  </div>
                </a>
              );
            })}
      </div>
    </div>
  );
}
