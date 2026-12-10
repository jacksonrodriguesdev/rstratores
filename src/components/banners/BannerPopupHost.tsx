// Host dos banners "fora do fluxo" (pop-ups): renderizados como overlay, não no fluxo da
// página. Montar no layout público junto do <BannersDisplay>. Ver docs/CMS_BANNERS.md.
import type { ComponentType } from "react";
import type { Banner, Idioma } from "../../lib/banners/tipos";
import { bannerVisivel } from "../../lib/banners/tipos";
import type { PopupCompProps } from "./_util";
import { PopupBanner } from "./PopupBanner";
import { SplitPopupBanner } from "./SplitPopupBanner";

const POPUPS: Record<string, ComponentType<PopupCompProps>> = {
  popup_banner: PopupBanner,
  split_popup_banner: SplitPopupBanner,
};

export function BannerPopupHost({ banners, idioma }: { banners: Banner[]; idioma: Idioma }) {
  const popups = banners.filter(
    (b) => b.template && POPUPS[b.template.key] && bannerVisivel(b.pais, idioma),
  );
  if (popups.length === 0) return null;
  return (
    <>
      {popups.map((b) => {
        const Comp = POPUPS[b.template!.key];
        return <Comp key={b.id} id={b.id} data={b.data} idioma={idioma} />;
      })}
    </>
  );
}
