// Layout de conteúdo (port de two_featured_images_icon_text_each_side.vue do Avenida):
// título + duas imagens em destaque, cada uma com título sobreposto e link.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, img, type BannerCompProps } from "./_util";
import type { DadosBanner, Idioma } from "../../lib/banners/tipos";

function Imagem({ data, idioma, n }: { data: DadosBanner; idioma: Idioma; n: number }) {
  const image = img(data[`card${n}_image`]);
  const title = txt(data, `card${n}_title`, idioma);
  const url = linkBanner(data[`card${n}_url`], idioma);
  const inner = (
    <div className="relative h-[250px] overflow-hidden rounded-lg">
      {image ? (
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
        />
      ) : (
        <div className="h-full w-full bg-zinc-100" />
      )}
      {title ? (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5">
          <h3 className="text-lg font-bold text-white">{title}</h3>
        </div>
      ) : null}
    </div>
  );
  return url ? (
    <a href={url} className="block w-full md:w-[48%]">
      {inner}
    </a>
  ) : (
    <div className="w-full md:w-[48%]">{inner}</div>
  );
}

export function TwoFeaturedImages({ data, idioma }: BannerCompProps) {
  const wrapperBg = str(data.wrapper_bg) || "#ffffff";
  const heading = txt(data, "heading", idioma);
  const headingColor = str(data.heading_color) || "#111827";

  return (
    <div className="rounded-lg p-4" style={{ backgroundColor: wrapperBg }}>
      {heading ? (
        <h2 className="mb-4 text-lg font-bold" style={{ color: headingColor }}>
          {heading}
        </h2>
      ) : null}
      <div className="flex flex-wrap justify-between gap-4 md:gap-0">
        <Imagem data={data} idioma={idioma} n={1} />
        <Imagem data={data} idioma={idioma} n={2} />
      </div>
    </div>
  );
}
