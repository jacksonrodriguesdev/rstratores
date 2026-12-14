// Imagem Comprável (port de ShoppableImageBanner.vue do Avenida): uma imagem grande com até
// 5 "hotspots" posicionáveis (x/y %), cada um com mini-card (imagem, título, preço, link).
// Obs.: o efeito de confete do original foi omitido (evita dependência extra).
import type { CSSProperties } from "react";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, num, str, img, type BannerCompProps } from "./_util";

export function ShoppableImageBanner({ data, idioma }: BannerCompProps) {
  const bgImage = img(data.bg_image);
  const height = num(data.banner_height, 600);
  const hotspots = [1, 2, 3, 4, 5]
    .map((i) => ({
      x: num(data[`h${i}_x`], 50),
      y: num(data[`h${i}_y`], 50),
      title: txt(data, `h${i}_title`, idioma),
      price: str(data[`h${i}_price`]),
      image: img(data[`h${i}_image`]),
      href: linkBanner(data[`h${i}_link`], idioma),
    }))
    .filter((h) => h.title);

  return (
    <div className="flex w-full justify-center">
      <div
        className="group relative mx-auto w-full max-w-7xl rounded-lg shadow-sm md:rounded-2xl"
        style={{ aspectRatio: `1280 / ${height}` } as CSSProperties}
      >
        <div className="absolute inset-0 overflow-hidden rounded-lg md:rounded-2xl">
          {bgImage ? (
            <img
              src={bgImage}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.02]"
            />
          ) : null}
          <div className="absolute inset-0 bg-black/10 transition-colors duration-500 group-hover:bg-black/20" />
        </div>

        {hotspots.map((h, i) => {
          const vert = h.y < 40 ? "top-full mt-4" : "bottom-full mb-4";
          const horiz = h.x < 20 ? "left-0" : h.x > 80 ? "right-0" : "left-1/2 -translate-x-1/2";
          const card = (
            <>
              {h.image ? (
                <div className="flex h-28 w-full items-center justify-center p-3">
                  <img
                    src={h.image}
                    alt=""
                    className="max-h-full max-w-full object-contain drop-shadow-md"
                  />
                </div>
              ) : null}
              <div className="flex flex-col items-center bg-gradient-to-b from-white/50 to-zinc-50/90 p-3 text-center">
                <h4 className="mb-2 line-clamp-2 px-1 text-[11px] font-extrabold leading-tight text-zinc-800">
                  {h.title}
                </h4>
                {h.price ? (
                  <div className="mb-3 rounded-full border border-purple-200 bg-purple-100 px-3 py-1 text-sm font-black text-purple-800">
                    {h.price}
                  </div>
                ) : null}
                <span className="flex w-full items-center justify-center gap-1 rounded-xl bg-zinc-900 py-2 text-center text-[10px] font-bold uppercase tracking-wider text-white transition-all hover:bg-purple-600">
                  Ver detalhes →
                </span>
              </div>
            </>
          );
          return (
            <div
              key={i}
              className="absolute z-10"
              style={{ left: `${h.x}%`, top: `${h.y}%`, transform: "translate(-50%, -50%)" }}
            >
              <a href={h.href ?? "#"} className="group/hotspot relative block cursor-pointer">
                <div className="absolute inset-0 scale-150 animate-ping rounded-full bg-purple-500/30" />
                <div className="absolute inset-0 scale-110 animate-pulse rounded-full bg-white/40" />
                <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white bg-white/90 text-zinc-800 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-purple-400 hover:bg-purple-600 hover:text-white md:h-10 md:w-10">
                  <svg
                    className="h-4 w-4 md:h-5 md:w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </div>
                <div
                  className={`invisible absolute z-30 w-48 overflow-hidden rounded-2xl border border-white/50 bg-white/95 opacity-0 shadow-2xl backdrop-blur-xl transition-all duration-500 group-hover/hotspot:visible group-hover/hotspot:opacity-100 ${vert} ${horiz}`}
                >
                  {card}
                </div>
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
