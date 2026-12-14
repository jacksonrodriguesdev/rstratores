// Layout de conteúdo (port de hero_left_icon_text_right.vue do Avenida): imagem à esquerda,
// bloco de ícone + título + subtítulo + botão à direita.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, img, type BannerCompProps } from "./_util";

export function HeroLeftIconTextRight({ data, idioma }: BannerCompProps) {
  const wrapperBg = str(data.wrapper_bg) || "#7a7a7a";
  const image = img(data.image);
  const icon = img(data.icon);
  const title = txt(data, "title", idioma);
  const subtitle = txt(data, "subtitle", idioma);
  const textColor = str(data.text_color) || "#ffffff";
  const ctaText = txt(data, "cta_text", idioma);
  const ctaUrl = linkBanner(data.cta_url, idioma);
  const ctaBg = str(data.cta_bg) || "#111827";

  return (
    <div className="overflow-hidden rounded-md sm:rounded-lg">
      <div className="flex flex-wrap" style={{ backgroundColor: wrapperBg }}>
        <div className="hidden h-[250px] w-2/5 overflow-hidden md:block">
          {image ? <img src={image} alt={title} className="h-full w-full object-cover" /> : null}
        </div>
        <div
          className="flex w-full flex-col justify-center gap-3 p-8 md:w-3/5"
          style={{ color: textColor }}
        >
          {icon ? <img src={icon} alt="" className="h-12 w-12 object-contain" /> : null}
          {title ? <h2 className="text-2xl font-black md:text-3xl">{title}</h2> : null}
          {subtitle ? <p className="text-base opacity-90">{subtitle}</p> : null}
          {ctaText && ctaUrl ? (
            <a
              href={ctaUrl}
              className="mt-2 inline-block w-fit rounded px-6 py-2.5 font-bold text-white transition hover:brightness-95"
              style={{ backgroundColor: ctaBg }}
            >
              {ctaText}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
