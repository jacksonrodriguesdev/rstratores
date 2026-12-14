// Layout de conteúdo (port de two_horizontal_cards_text_left_image_right.vue do Avenida):
// dois cards lado a lado, cada um com texto à esquerda e imagem à direita.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, img, type BannerCompProps } from "./_util";
import type { DadosBanner, Idioma } from "../../lib/banners/tipos";

function Card({ data, idioma, n }: { data: DadosBanner; idioma: Idioma; n: number }) {
  const title = txt(data, `card${n}_title`, idioma);
  const text = txt(data, `card${n}_text`, idioma);
  const image = img(data[`card${n}_image`]);
  const url = linkBanner(data[`card${n}_url`], idioma);
  const bg = str(data[`card${n}_bg`]) || "#f4f4f5";
  const color = str(data[`card${n}_color`]) || "#111827";

  const inner = (
    <div
      className="flex w-full overflow-hidden rounded-lg shadow-sm transition hover:shadow-md"
      style={{ backgroundColor: bg }}
    >
      <div className="flex w-1/2 flex-col justify-center gap-2 p-6" style={{ color }}>
        {title ? <h3 className="text-xl font-bold">{title}</h3> : null}
        {text ? <p className="text-sm opacity-90">{text}</p> : null}
      </div>
      <div className="h-[200px] w-1/2 overflow-hidden">
        {image ? <img src={image} alt={title} className="h-full w-full object-cover" /> : null}
      </div>
    </div>
  );

  return url ? (
    <a href={url} className="block w-full md:w-[49%]">
      {inner}
    </a>
  ) : (
    <div className="w-full md:w-[49%]">{inner}</div>
  );
}

export function TwoHorizontalCards({ data, idioma }: BannerCompProps) {
  return (
    <div className="flex flex-wrap justify-between gap-4 md:gap-0">
      <Card data={data} idioma={idioma} n={1} />
      <Card data={data} idioma={idioma} n={2} />
    </div>
  );
}
