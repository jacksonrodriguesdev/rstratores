// Cupom (port de CouponBanner.vue do Avenida, versão desacoplada): mostra um cupom em estilo
// ticket, com botão "copiar" e link para a carteira (/cupones). A aplicação automática no
// carrinho fica como gancho futuro, dependente do sistema de cupons. Ver [[carteira-cupons-port]].
import { useState } from "react";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, img, type BannerCompProps } from "./_util";

export function CouponBanner({ data, idioma }: BannerCompProps) {
  const title =
    txt(data, "title", idioma) || (idioma === "pt" ? "Cupom de desconto" : "Cupón de descuento");
  const subtitle = txt(data, "subtitle", idioma);
  const code = str(data.coupon_code).toUpperCase();
  const image = img(data.image);
  const bg = str(data.bg_color) || "#111827";
  const textColor = str(data.text_color) || "#ffffff";
  const codeBg = str(data.code_bg_color) || "#ffffff";
  const codeColor = str(data.code_text_color) || "#111827";
  const ctaText =
    txt(data, "cta_text", idioma) || (idioma === "pt" ? "Ver meus cupons" : "Ver mis cupones");
  const ctaUrl = linkBanner(data.cta_url, idioma) ?? linkBanner("/cupones", idioma);

  const [copiado, setCopiado] = useState(false);
  const copiar = () => {
    if (!code) return;
    try {
      void navigator.clipboard?.writeText(code);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* ignora */
    }
  };

  return (
    <section
      className="flex w-full flex-col items-center gap-5 rounded-xl p-6 shadow-sm @container md:flex-row md:gap-8 md:p-8"
      style={{ backgroundColor: bg, color: textColor }}
    >
      {image ? (
        <img src={image} alt="" className="h-24 w-24 shrink-0 rounded-lg object-cover shadow-sm" />
      ) : null}
      <div className="flex-1 text-center md:text-left">
        <h3 className="text-2xl font-black uppercase tracking-tight">{title}</h3>
        {subtitle ? <p className="mt-1 text-sm opacity-90">{subtitle}</p> : null}
      </div>
      {code ? (
        <div className="flex flex-col items-center gap-2">
          <div
            className="flex items-center gap-3 rounded-lg border-2 border-dashed px-5 py-3 shadow-inner"
            style={{ backgroundColor: codeBg, color: codeColor, borderColor: "rgba(0,0,0,0.15)" }}
          >
            <span className="text-xl font-black tracking-[0.2em]">{code}</span>
            <button
              type="button"
              onClick={copiar}
              className="rounded bg-black/10 px-3 py-1 text-xs font-bold uppercase transition hover:bg-black/20"
            >
              {copiado
                ? idioma === "pt"
                  ? "Copiado!"
                  : "¡Copiado!"
                : idioma === "pt"
                  ? "Copiar"
                  : "Copiar"}
            </button>
          </div>
          {ctaUrl ? (
            <a
              href={ctaUrl}
              className="text-xs font-semibold underline opacity-90 hover:opacity-100"
            >
              {ctaText}
            </a>
          ) : null}
        </div>
      ) : ctaUrl ? (
        <a
          href={ctaUrl}
          className="rounded-lg bg-white px-6 py-3 font-bold text-zinc-900 transition hover:brightness-95"
        >
          {ctaText}
        </a>
      ) : null}
    </section>
  );
}
