// Três Destaques Verticais (port de ThreeVerticalBanners.vue do Avenida): 3 banners retrato.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, type BannerCompProps } from "./_util";

export function ThreeVerticalBanners({ data, idioma }: BannerCompProps) {
  const cards = [1, 2, 3]
    .map((n) => ({
      image: str(data[`b${n}_image`]),
      title: txt(data, `b${n}_title`, idioma),
      href: linkBanner(data[`b${n}_link`], idioma),
    }))
    .filter((c) => c.image);

  if (cards.length === 0) return null;

  return (
    <div className="mx-auto grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((c, i) => {
        const inner = (
          <>
            <img
              src={c.image}
              alt={c.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/30" />
            {c.title ? (
              <div className="absolute inset-0 flex items-end justify-center p-4">
                <span className="rounded bg-white/90 px-4 py-2 text-lg font-bold uppercase tracking-wide text-zinc-900 shadow-lg backdrop-blur-sm">
                  {c.title}
                </span>
              </div>
            ) : null}
          </>
        );
        const cls = "group relative block h-[420px] overflow-hidden rounded-2xl";
        return c.href ? (
          <a key={i} href={c.href} className={cls}>
            {inner}
          </a>
        ) : (
          <div key={i} className={cls}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}
