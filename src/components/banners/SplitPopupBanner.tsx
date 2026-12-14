// Pop-up em Duas Colunas (port de SplitPopupBanner.vue do Avenida): diálogo com textos e dois
// botões opcionais à esquerda e imagem à direita. Dispensado pelo resto da sessão.
import { useEffect, useState } from "react";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, num, str, img, type PopupCompProps } from "./_util";

export function SplitPopupBanner({ id, data, idioma, preview = false }: PopupCompProps) {
  const bg = str(data.background_color) || "#222220";
  const textColor = str(data.text_color) || "#f5f5f4";
  const mutedColor = str(data.muted_color) || "#bdbdb3";
  const badge = txt(data, "badge", idioma);
  const badgeBg = str(data.badge_background) || "#082745";
  const badgeColor = str(data.badge_color) || "#78b7ff";
  const title = txt(data, "title", idioma);
  const description = txt(data, "description", idioma);
  const footerText = txt(data, "footer_text", idioma);
  const image = img(data.image);
  const imageBg = str(data.image_background) || "#d97757";
  const delay = num(data.delay_ms, 1200);

  const primaryText = txt(data, "primary_text", idioma);
  const primaryUrl = linkBanner(data.primary_url, idioma);
  const primaryBg = str(data.primary_background) || "#ffffff";
  const primaryColor = str(data.primary_color) || "#171717";
  const secondaryText = txt(data, "secondary_text", idioma);
  const secondaryUrl = linkBanner(data.secondary_url, idioma);
  const secondaryBg = str(data.secondary_background) || "#393937";
  const secondaryColor = str(data.secondary_color) || "#f5f5f4";

  const chave = `agro-popup-${id ?? "preview"}`;
  const [visivel, setVisivel] = useState(preview);
  useEffect(() => {
    if (preview) return;
    let dispensado = false;
    try {
      dispensado = sessionStorage.getItem(chave) === "1";
    } catch {
      dispensado = false;
    }
    if (dispensado) return;
    const t = setTimeout(() => setVisivel(true), delay);
    return () => clearTimeout(t);
  }, [preview, chave, delay]);

  const fechar = () => {
    setVisivel(false);
    try {
      sessionStorage.setItem(chave, "1");
    } catch {
      /* ignora */
    }
  };

  if (!visivel) return null;

  const primaria = primaryText && primaryUrl;
  const secundaria = secondaryText && secondaryUrl;

  return (
    <div
      className={
        preview
          ? "flex items-center justify-center p-4"
          : "fixed inset-0 z-[9998] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      }
    >
      {!preview ? (
        <button type="button" aria-label="Fechar" className="absolute inset-0" onClick={fechar} />
      ) : null}
      <div
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-[1040px] overflow-y-auto rounded-[20px] shadow-2xl"
        style={{ backgroundColor: bg, color: textColor }}
      >
        <button
          type="button"
          onClick={fechar}
          aria-label="Fechar"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-[10px] bg-black/50 text-white transition hover:bg-black/70"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="m6 6 12 12M6 18 18 6" />
          </svg>
        </button>
        <div className={image ? "grid md:grid-cols-2" : "grid grid-cols-1"}>
          <div className="flex flex-col p-6 pt-16 md:min-h-[520px] md:p-8">
            {badge ? (
              <span
                className="mb-5 w-fit rounded-[6px] px-2.5 py-1 text-xs font-semibold"
                style={{ backgroundColor: badgeBg, color: badgeColor }}
              >
                {badge}
              </span>
            ) : null}
            {title ? (
              <h2 className="text-3xl font-semibold leading-tight md:text-4xl">{title}</h2>
            ) : null}
            {description ? (
              <p className="mt-5 whitespace-pre-line text-base leading-relaxed md:text-lg">
                {description}
              </p>
            ) : null}
            <div className="mt-8 space-y-4 md:mt-auto md:pt-12">
              {footerText ? (
                <p
                  className="whitespace-pre-line text-sm leading-relaxed md:text-base"
                  style={{ color: mutedColor }}
                >
                  {footerText}
                </p>
              ) : null}
              {primaria ? (
                <a
                  href={primaryUrl}
                  onClick={fechar}
                  className="block rounded-[10px] px-5 py-3 text-center font-medium transition hover:opacity-90"
                  style={{ backgroundColor: primaryBg, color: primaryColor }}
                >
                  {primaryText}
                </a>
              ) : null}
              {secundaria ? (
                <a
                  href={secondaryUrl}
                  onClick={fechar}
                  className="block rounded-[10px] px-5 py-3 text-center font-medium transition hover:opacity-90"
                  style={{ backgroundColor: secondaryBg, color: secondaryColor }}
                >
                  {secondaryText}
                </a>
              ) : null}
            </div>
          </div>
          {image ? (
            <div
              className="flex min-h-[240px] items-center justify-center p-6 md:min-h-[520px] md:p-8"
              style={{ backgroundColor: imageBg }}
            >
              <img
                src={image}
                alt=""
                className="max-h-[360px] w-full object-contain md:max-h-[520px]"
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
