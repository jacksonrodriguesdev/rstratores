// Layout de conteúdo (port de three_cards_main_image_four_thumbs.vue do Avenida): uma imagem
// principal grande + quatro miniaturas ao lado, todas com link.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, img, type BannerCompProps } from "./_util";

export function ThreeCardsMainImageFourThumbs({ data, idioma }: BannerCompProps) {
  const mainImage = img(data.main_image);
  const mainTitle = txt(data, "main_title", idioma);
  const mainUrl = linkBanner(data.main_url, idioma);

  const main = (
    <div className="relative h-full min-h-[260px] overflow-hidden rounded-lg">
      {mainImage ? (
        <img
          src={mainImage}
          alt={mainTitle}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
        />
      ) : (
        <div className="h-full w-full bg-zinc-100" />
      )}
      {mainTitle ? (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6">
          <h3 className="text-2xl font-black text-white">{mainTitle}</h3>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {mainUrl ? (
        <a href={mainUrl} className="block">
          {main}
        </a>
      ) : (
        main
      )}
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((n) => {
          const thumb = img(data[`thumb${n}_image`]);
          const url = linkBanner(data[`thumb${n}_url`], idioma);
          const inner = (
            <div className="relative h-[120px] overflow-hidden rounded-lg md:h-full">
              {thumb ? (
                <img
                  src={thumb}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              ) : (
                <div className="h-full w-full bg-zinc-100" />
              )}
            </div>
          );
          return url ? (
            <a key={n} href={url} className="block">
              {inner}
            </a>
          ) : (
            <div key={n}>{inner}</div>
          );
        })}
      </div>
    </div>
  );
}
