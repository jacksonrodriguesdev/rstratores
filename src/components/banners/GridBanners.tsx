// Grid de Ofertas (port de GridBanners.vue do Avenida). Mosaico de até 4 banners.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, num, str, type BannerCompProps } from "./_util";

const COLS: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

export function GridBanners({ data, idioma }: BannerCompProps) {
  const cols = Math.min(4, Math.max(1, num(data.columns_desktop, 4)));
  const cards = [1, 2, 3, 4]
    .map((n) => ({
      image: str(data[`card${n}_image`]),
      href: linkBanner(data[`card${n}_link`], idioma),
      title: txt(data, `card${n}_title`, idioma),
    }))
    .filter((c) => c.image);

  if (cards.length === 0) return null;

  return (
    <div className={`grid grid-cols-2 gap-3 ${COLS[cols]}`}>
      {cards.map((c, i) => {
        const inner = (
          <>
            <img
              src={c.image}
              alt={c.title || `Banner ${i + 1}`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {c.title ? (
              <span className="absolute bottom-0 left-0 right-0 bg-black/40 p-2 text-center text-sm font-semibold text-white">
                {c.title}
              </span>
            ) : null}
          </>
        );
        return (
          <div key={i} className="group relative overflow-hidden rounded-lg">
            {c.href ? (
              <a href={c.href} className="block h-full w-full">
                {inner}
              </a>
            ) : (
              inner
            )}
          </div>
        );
      })}
    </div>
  );
}
