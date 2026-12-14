// Layout de conteúdo (port de highlight_header_plus_icon_text_row_below.vue do Avenida):
// cabeçalho em destaque (ícone + título + botão) e uma linha de itens ícone + texto abaixo.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, img, type BannerCompProps } from "./_util";
import type { DadosBanner, Idioma } from "../../lib/banners/tipos";

function Item({ data, idioma, n }: { data: DadosBanner; idioma: Idioma; n: number }) {
  const icon = img(data[`item${n}_icon`]);
  const title = txt(data, `item${n}_title`, idioma);
  const text = txt(data, `item${n}_text`, idioma);
  if (!icon && !title && !text) return null;
  return (
    <div className="flex items-start gap-3">
      {icon ? <img src={icon} alt="" className="h-10 w-10 shrink-0 object-contain" /> : null}
      <div>
        {title ? <p className="font-bold text-zinc-800">{title}</p> : null}
        {text ? <p className="text-sm text-zinc-500">{text}</p> : null}
      </div>
    </div>
  );
}

export function HighlightHeaderIconTextRow({ data, idioma }: BannerCompProps) {
  const headerBg = str(data.header_bg) || "#7642a5";
  const headerColor = str(data.header_color) || "#ffffff";
  const headerIcon = img(data.header_icon);
  const headerTitle = txt(data, "header_title", idioma);
  const ctaText = txt(data, "cta_text", idioma);
  const ctaUrl = linkBanner(data.cta_url, idioma);
  const ctaBg = str(data.cta_bg) || "#111827";

  return (
    <div className="overflow-hidden rounded-md sm:rounded-lg">
      <div
        className="flex items-center gap-4 rounded-t-lg p-4"
        style={{ backgroundColor: headerBg, color: headerColor }}
      >
        {headerIcon ? (
          <img src={headerIcon} alt="" className="h-[30px] w-auto object-contain" />
        ) : null}
        {headerTitle ? <p className="text-xl font-bold">{headerTitle}</p> : null}
        {ctaText && ctaUrl ? (
          <a
            href={ctaUrl}
            className="ml-auto hidden rounded px-4 py-2 font-semibold text-white transition hover:brightness-110 sm:block"
            style={{ backgroundColor: ctaBg }}
          >
            {ctaText}
          </a>
        ) : null}
      </div>
      <div className="grid grid-cols-1 gap-6 rounded-b-lg border border-t-0 border-zinc-100 bg-white p-6 sm:grid-cols-3">
        <Item data={data} idioma={idioma} n={1} />
        <Item data={data} idioma={idioma} n={2} />
        <Item data={data} idioma={idioma} n={3} />
      </div>
    </div>
  );
}
