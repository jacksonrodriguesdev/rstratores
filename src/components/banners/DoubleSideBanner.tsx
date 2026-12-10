// Banner Duplo (port de DoubleSideBanner.vue do Avenida): 2 banners de 50% lado a lado.
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, type BannerCompProps } from "./_util";

function Lado({ image, title, href }: { image: string; title: string; href?: string }) {
  if (!image) return null;
  const inner = (
    <>
      <img
        src={image}
        alt={title}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/30" />
      {title ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
          <span className="transform rounded bg-white/90 px-6 py-3 text-xl font-bold uppercase tracking-wider text-zinc-900 shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:-translate-y-2">
            {title}
          </span>
        </div>
      ) : null}
    </>
  );
  const cls =
    "group relative block h-[300px] w-full overflow-hidden rounded-2xl md:h-[500px] md:w-1/2";
  return href ? (
    <a href={href} className={cls}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export function DoubleSideBanner({ data, idioma }: BannerCompProps) {
  return (
    <div className="mx-auto w-full">
      <div className="flex flex-col gap-4 md:flex-row">
        <Lado
          image={str(data.b1_image)}
          title={txt(data, "b1_title", idioma)}
          href={linkBanner(data.b1_link, idioma)}
        />
        <Lado
          image={str(data.b2_image)}
          title={txt(data, "b2_title", idioma)}
          href={linkBanner(data.b2_link, idioma)}
        />
      </div>
    </div>
  );
}
