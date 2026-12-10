// Categorias Circulares (port de CircularCategoriesBanner.vue do Avenida): até 6 atalhos
// circulares com imagem, título e link.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, type BannerCompProps } from "./_util";

export function CircularCategoriesBanner({ data, idioma }: BannerCompProps) {
  const title = txt(data, "title", idioma);
  const itens = [1, 2, 3, 4, 5, 6]
    .map((i) => ({
      image: str(data[`c${i}_image`]),
      title: txt(data, `c${i}_title`, idioma),
      href: linkBanner(data[`c${i}_link`], idioma),
    }))
    .filter((c) => c.image);

  if (itens.length === 0) return null;

  return (
    <div className="w-full bg-white py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4">
        {title ? (
          <h2 className="mb-8 text-center text-xl font-bold text-zinc-800 md:text-2xl">{title}</h2>
        ) : null}
        <div className="flex flex-wrap justify-center gap-4 md:gap-8">
          {itens.map((c, i) => {
            const inner = (
              <>
                <div className="transform rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 p-1 shadow-md transition-transform duration-300 group-hover:scale-110">
                  <div className="h-20 w-20 rounded-full bg-white p-1 md:h-24 md:w-24">
                    <img
                      src={c.image}
                      alt={c.title}
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>
                </div>
                <span className="text-center text-xs font-semibold text-zinc-700 transition-colors group-hover:text-purple-700 md:text-sm">
                  {c.title}
                </span>
              </>
            );
            const cls = "group flex w-[100px] flex-col items-center gap-3 md:w-[120px]";
            return c.href ? (
              <a key={i} href={c.href} className={`${cls} cursor-pointer`}>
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
