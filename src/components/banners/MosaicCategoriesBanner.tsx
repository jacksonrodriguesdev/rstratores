// Mosaico de Categorias (port de MosaicCategoriesBanner.vue do Avenida): 1 banner principal
// grande à esquerda + 2 secundários à direita.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, type BannerCompProps } from "./_util";

export function MosaicCategoriesBanner({ data, idioma }: BannerCompProps) {
  const main = {
    image: str(data.main_image),
    title: txt(data, "main_title", idioma),
    href: linkBanner(data.main_link, idioma),
  };
  const secs = [1, 2].map((n) => ({
    image: str(data[`sec${n}_image`]),
    title: txt(data, `sec${n}_title`, idioma),
    href: linkBanner(data[`sec${n}_link`], idioma),
  }));

  if (!main.image && !secs.some((s) => s.image)) return null;

  const wrap = (href: string | undefined, cls: string, inner: React.ReactNode) =>
    href ? (
      <a href={href} className={cls}>
        {inner}
      </a>
    ) : (
      <div className={cls}>{inner}</div>
    );

  return (
    <div className="mx-auto w-full">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {main.image
          ? wrap(
              main.href,
              "group relative block h-[300px] overflow-hidden rounded-2xl md:h-[600px]",
              <>
                <img
                  src={main.image}
                  alt={main.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 w-full translate-y-2 p-6 text-white transition-transform duration-300 group-hover:translate-y-0 md:p-10">
                  {main.title ? (
                    <h3 className="mb-2 text-2xl font-bold md:text-4xl">{main.title}</h3>
                  ) : null}
                </div>
              </>,
            )
          : null}

        <div className="grid h-[600px] grid-rows-2 gap-4">
          {secs.map((s, i) => {
            if (!s.image) return null;
            const cls = "group relative block h-[290px] overflow-hidden rounded-2xl";
            const inner = (
              <>
                <img
                  src={s.image}
                  alt={s.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/40" />
                {s.title ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-white">
                    <h3 className="text-center text-xl font-bold tracking-wide md:text-3xl">
                      {s.title}
                    </h3>
                  </div>
                ) : null}
              </>
            );
            return s.href ? (
              <a key={i} href={s.href} className={cls}>
                {inner}
              </a>
            ) : (
              <div key={i} className={cls}>
                {inner}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
