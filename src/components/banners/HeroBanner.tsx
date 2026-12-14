// Hero Banner Responsivo (port de HeroBanner.vue do Avenida). Imagem desktop/mobile
// com textos opcionais sobrepostos e botão. Ver docs/CMS_BANNERS.md.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, img, type BannerCompProps } from "./_util";

export function HeroBanner({ data, idioma }: BannerCompProps) {
  const imageDesktop = img(data.image_desktop);
  const imageMobile = img(data.image_mobile) || imageDesktop;
  const href = linkBanner(data.link_url, idioma);
  const title = txt(data, "title", idioma);
  const subtitle = txt(data, "subtitle", idioma);
  const buttonText = txt(data, "button_text", idioma);
  const buttonColor = str(data.button_color) || "#d97706";

  const temTexto = title || subtitle || buttonText;

  const conteudo = (
    <>
      <picture className="block w-full">
        <source media="(min-width: 768px)" srcSet={imageDesktop} />
        <img src={imageMobile} alt={title || "Banner"} className="h-auto w-full object-cover" />
      </picture>
      {temTexto ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 p-6 text-center transition-colors group-hover:bg-black/30">
          {title ? (
            <h2 className="mb-2 text-3xl font-bold text-white drop-shadow-md md:text-5xl">
              {title}
            </h2>
          ) : null}
          {subtitle ? (
            <p className="mb-6 text-lg text-white drop-shadow md:text-xl">{subtitle}</p>
          ) : null}
          {buttonText ? (
            <span
              className="inline-block rounded-md px-8 py-3 font-semibold text-white shadow-lg transition-transform hover:scale-105"
              style={{ backgroundColor: buttonColor }}
            >
              {buttonText}
            </span>
          ) : null}
        </div>
      ) : null}
    </>
  );

  return (
    <div className="group relative w-full overflow-hidden">
      {href ? (
        <a href={href} className="relative block h-full w-full">
          {conteudo}
        </a>
      ) : (
        <div className="relative block h-full w-full cursor-default">{conteudo}</div>
      )}
    </div>
  );
}
