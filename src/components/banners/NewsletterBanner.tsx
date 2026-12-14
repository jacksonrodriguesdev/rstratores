// Faixa de Newsletter/Engajamento (port de NewsletterBanner.vue do Avenida).
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, img, type BannerCompProps } from "./_util";

export function NewsletterBanner({ data, idioma }: BannerCompProps) {
  const bgColor = str(data.bg_color) || "#1e40af";
  const bgImage = img(data.bg_image);
  const title = txt(data, "title", idioma);
  const subtitle = txt(data, "subtitle", idioma);
  const buttonText = txt(data, "button_text", idioma);
  const href = linkBanner(data.button_link, idioma);

  return (
    <div className="relative flex w-full items-center justify-center overflow-hidden py-16 md:py-24">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundColor: bgColor,
          backgroundImage: bgImage ? `url(${bgImage})` : undefined,
        }}
      />
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
      <div className="relative z-10 w-full max-w-2xl px-4 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-md">
          <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>
        {title ? (
          <h2 className="mb-4 text-3xl font-black tracking-tight text-white md:text-5xl">
            {title}
          </h2>
        ) : null}
        {subtitle ? <p className="mb-8 text-lg text-white/90">{subtitle}</p> : null}
        {buttonText ? (
          <a
            href={href ?? "#"}
            className="inline-flex transform items-center justify-center rounded-full bg-white px-8 py-4 font-bold text-zinc-900 shadow-xl transition-all hover:-translate-y-1 hover:bg-zinc-50 hover:shadow-2xl"
          >
            {buttonText}
          </a>
        ) : null}
      </div>
    </div>
  );
}
