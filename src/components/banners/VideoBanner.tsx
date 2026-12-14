// Banner de Vídeo (port de VideoBanner.vue do Avenida): tela dividida com vídeo YouTube
// (autoplay mudo em loop) e identidade visual lateral.
import type { CSSProperties } from "react";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, num, str, img, type BannerCompProps } from "./_util";

function youtubeEmbed(url: string): string | null {
  if (!url) return null;
  const m = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
  if (m && m[2].length === 11) {
    const id = m[2];
    return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&showinfo=0&rel=0&modestbranding=1&enablejsapi=1&playsinline=1`;
  }
  return null;
}

export function VideoBanner({ data, idioma }: BannerCompProps) {
  const bgImage = img(data.background_image);
  const logo = img(data.logo_image);
  const embed = youtubeEmbed(str(data.youtube_url));
  const title = txt(data, "title", idioma);
  const titleColor = str(data.title_color) || "#ffffff";
  const badge = txt(data, "badge_text", idioma);
  const badgeBg = str(data.badge_bg_color) || "#00b86b";
  const badgeColor = str(data.badge_text_color) || "#ffffff";
  const buttonText = txt(data, "button_text", idioma);
  const buttonLink = linkBanner(data.button_link, idioma) ?? "#";
  const buttonBg = str(data.button_bg_color) || "#333333";
  const buttonColor = str(data.button_text_color) || "#ffffff";
  const width = num(data.banner_width, 100);
  const height = num(data.banner_height, 400);

  const wrapperStyle = {
    maxWidth: `${width}%`,
    margin: "0 auto",
    "--banner-height": `${height}px`,
  } as CSSProperties;

  return (
    <div
      className="relative flex min-h-[var(--banner-height)] w-full flex-col overflow-hidden text-white md:h-[var(--banner-height)] md:flex-row"
      style={wrapperStyle}
    >
      {bgImage ? (
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${bgImage}')` }}
        />
      ) : null}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-black/90 via-black/70 to-black/80 md:bg-gradient-to-r md:from-black/90 md:via-black/60 md:to-transparent" />

      {/* Lado esquerdo: identidade */}
      <div className="relative z-10 flex w-full items-center px-4 py-8 sm:px-6 sm:py-10 md:w-1/2 md:p-12 lg:p-16">
        <div className="flex w-full max-w-lg flex-col items-start gap-3 sm:gap-4">
          {logo ? (
            <img
              src={logo}
              alt=""
              className="mb-2 max-h-10 max-w-[80%] object-contain sm:max-h-12 sm:max-w-full"
            />
          ) : null}
          {badge ? (
            <span
              className="max-w-full break-words rounded-md px-3 py-1 text-[10px] font-bold uppercase tracking-wider sm:text-xs"
              style={{ backgroundColor: badgeBg, color: badgeColor }}
            >
              {badge}
            </span>
          ) : null}
          {title ? (
            <h2
              className="w-full break-words text-2xl font-extrabold leading-tight tracking-tight drop-shadow-lg sm:text-3xl md:text-4xl lg:text-5xl"
              style={{ color: titleColor }}
            >
              {title}
            </h2>
          ) : null}
          {buttonText ? (
            <a
              href={buttonLink}
              className="mt-2 flex max-w-full items-center justify-center gap-2 break-words rounded px-5 py-2.5 text-sm font-semibold shadow-lg sm:mt-4 sm:px-6 sm:py-3 sm:text-base"
              style={{ backgroundColor: buttonBg, color: buttonColor }}
            >
              {buttonText}
            </a>
          ) : null}
        </div>
      </div>

      {/* Lado direito: player */}
      <div className="relative z-10 flex w-full items-center justify-center px-4 pb-8 sm:px-6 sm:pb-10 md:w-1/2 md:p-10 lg:p-12">
        <div className="relative aspect-video w-full max-w-2xl overflow-hidden border border-white/10 bg-black shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
          <div className="pointer-events-none h-full w-full md:scale-125">
            {embed ? (
              <iframe
                src={embed}
                className="h-full w-full"
                title="Vídeo do banner"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-zinc-500">
                Vídeo indisponível
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
