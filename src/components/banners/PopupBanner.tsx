// Pop-up Promocional (port de PopupBanner.vue do Avenida): modal central guiado por imagem,
// com botão opcional. Dispensado pelo resto da sessão (sessionStorage).
import { useEffect, useState } from "react";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, num, str, img, type PopupCompProps } from "./_util";

export function PopupBanner({ id, data, idioma, preview = false }: PopupCompProps) {
  const image = img(data.image);
  const bg = str(data.background_color) || "#ffffff";
  const width = str(data.popup_width) || "500px";
  const delay = num(data.delay_ms, 1200);
  const buttonText = txt(data, "button_text", idioma);
  const buttonUrl = linkBanner(data.button_url, idioma);
  const buttonBg = str(data.button_bg_color) || "#7e22ce";
  const buttonColor = str(data.button_text_color) || "#ffffff";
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

  if (!visivel || !image) return null;

  const botao =
    buttonText && buttonUrl ? (
      <div className="flex justify-center bg-inherit p-4">
        <a
          href={buttonUrl}
          className="block w-full max-w-xs rounded px-6 py-3 text-center font-bold shadow-md transition hover:opacity-90"
          style={{ backgroundColor: buttonBg, color: buttonColor }}
        >
          {buttonText}
        </a>
      </div>
    ) : null;

  return (
    <div
      className={
        preview
          ? "flex items-center justify-center p-4"
          : "fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
      }
    >
      {!preview ? (
        <button
          type="button"
          aria-label="Fechar"
          className="absolute inset-0 cursor-pointer"
          onClick={fechar}
        />
      ) : null}
      <div
        className="relative flex w-full flex-col overflow-hidden rounded-xl shadow-2xl"
        style={{ backgroundColor: bg, maxWidth: width }}
      >
        {!preview ? (
          <button
            type="button"
            onClick={fechar}
            aria-label="Fechar"
            className="absolute right-2 top-2 z-10 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/80"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        ) : null}
        {buttonUrl ? (
          <a href={buttonUrl} className="block">
            <img src={image} alt="" className="max-h-[80vh] w-full object-contain" />
          </a>
        ) : (
          <img src={image} alt="" className="max-h-[80vh] w-full object-contain" />
        )}
        {botao}
      </div>
    </div>
  );
}
