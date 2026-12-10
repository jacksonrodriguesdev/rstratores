// Despachante público (port de BannersDisplay.vue do Avenida): recebe os banners já
// compostos para uma página e renderiza cada um pelo componente do seu template.
// Registro key→componente cresce conforme os tipos são portados. Ver docs/CMS_BANNERS.md.
import type { ComponentType } from "react";
import type { Banner, Idioma } from "../../lib/banners/tipos";
import type { BannerCompProps } from "./_util";
import { HeroBanner } from "./HeroBanner";
import { GridBanners } from "./GridBanners";
import { DoubleSideBanner } from "./DoubleSideBanner";
import { ThreeVerticalBanners } from "./ThreeVerticalBanners";
import { FeaturesStrip } from "./FeaturesStrip";
import { NewsletterBanner } from "./NewsletterBanner";
import { VideoBanner } from "./VideoBanner";
import { CircularCategoriesBanner } from "./CircularCategoriesBanner";
import { MosaicCategoriesBanner } from "./MosaicCategoriesBanner";
import { PartnersCarouselBanner } from "./PartnersCarouselBanner";
import { ShoppableImageBanner } from "./ShoppableImageBanner";
import { ProductSliderBanner } from "./ProductSliderBanner";
import { FlashSaleBanner } from "./FlashSaleBanner";
import { BrandShowcaseBanner } from "./BrandShowcaseBanner";
import { CinematicCarouselBanner } from "./CinematicCarouselBanner";
import { ExpansiveHoverCarouselBanner } from "./ExpansiveHoverCarouselBanner";
import { StoriesCarouselBanner } from "./StoriesCarouselBanner";
import { OffersBanner } from "./OffersBanner";
import { HeroLeftIconTextRight } from "./HeroLeftIconTextRight";
import { TwoHorizontalCards } from "./TwoHorizontalCards";
import { TwoFeaturedImages } from "./TwoFeaturedImages";
import { HighlightHeaderIconTextRow } from "./HighlightHeaderIconTextRow";
import { ThreeCardsMainImageFourThumbs } from "./ThreeCardsMainImageFourThumbs";
import { CategoryCardsBanner } from "./CategoryCardsBanner";
import { CategoriesHeroBanner } from "./CategoriesHeroBanner";
import { CouponBanner } from "./CouponBanner";

const REGISTRO: Record<string, ComponentType<BannerCompProps>> = {
  hero_banner_responsive: HeroBanner,
  grid_banners: GridBanners,
  double_side_banner: DoubleSideBanner,
  three_vertical_banners: ThreeVerticalBanners,
  features_strip: FeaturesStrip,
  newsletter_banner: NewsletterBanner,
  video_banner: VideoBanner,
  circular_categories_banner: CircularCategoriesBanner,
  mosaic_categories_banner: MosaicCategoriesBanner,
  partners_carousel_banner: PartnersCarouselBanner,
  shoppable_image_banner: ShoppableImageBanner,
  product_slider_banner: ProductSliderBanner,
  flash_sale_banner: FlashSaleBanner,
  brand_showcase_banner: BrandShowcaseBanner,
  cinematic_carousel: CinematicCarouselBanner,
  expansive_hover_carousel: ExpansiveHoverCarouselBanner,
  stories_carousel: StoriesCarouselBanner,
  offers: OffersBanner,
  hero_left_icon_text_right: HeroLeftIconTextRight,
  two_horizontal_cards_text_left_image_right: TwoHorizontalCards,
  two_featured_images_icon_text_each_side: TwoFeaturedImages,
  highlight_header_plus_icon_text_row_below: HighlightHeaderIconTextRow,
  three_cards_main_image_four_thumbs: ThreeCardsMainImageFourThumbs,
  category_cards_banner: CategoryCardsBanner,
  categories_hero_banner: CategoriesHeroBanner,
  coupon_banner: CouponBanner,
};

// Banners que não entram no fluxo normal (aparecem como overlay/popup).
const FORA_DO_FLUXO = new Set(["popup_banner", "split_popup_banner"]);
// Tipos de largura total (sem o padding lateral do fluxo).
const LARGURA_TOTAL = new Set([
  "hero_banner_responsive",
  "categories_hero_banner",
  "features_strip",
  "newsletter_banner",
  "video_banner",
  "circular_categories_banner",
  "flash_sale_banner",
  "cinematic_carousel",
  "stories_carousel",
]);

export function BannersDisplay({
  banners,
  idioma,
  padded = true,
}: {
  banners: Banner[];
  idioma: Idioma;
  padded?: boolean;
}) {
  const visiveis = banners.filter(
    (b) => b.template && REGISTRO[b.template.key] && !FORA_DO_FLUXO.has(b.template.key),
  );
  if (visiveis.length === 0) return null;

  return (
    <div className="flex flex-col">
      {visiveis.map((b, i) => {
        const Comp = REGISTRO[b.template!.key];
        const semMargem = LARGURA_TOTAL.has(b.template!.key);
        return (
          <div
            key={b.id ?? `${b.template!.key}-${i}`}
            className={[!semMargem ? "px-4 md:px-8" : "", i > 0 ? "mt-4 md:mt-8" : ""]
              .filter(Boolean)
              .join(" ")}
          >
            <Comp data={b.data} idioma={idioma} />
          </div>
        );
      })}
    </div>
  );
}

// Tipos de template já portados (para o admin saber o que já tem componente de render).
// Inclui os pop-ups, que renderizam via <BannerPopupHost> (fora do REGISTRO de fluxo).
export const TEMPLATES_RENDERIZAVEIS = [...Object.keys(REGISTRO), ...FORA_DO_FLUXO];
