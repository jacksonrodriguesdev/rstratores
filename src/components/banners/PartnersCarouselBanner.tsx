// Carrossel de Marcas/Parceiros (port de PartnersCarouselBanner.vue do Avenida, em modo
// manual): faixa de logos com rolagem horizontal e setas. Lista `marcas` = {logo, nome, link}.
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, str, img, type BannerCompProps } from "./_util";

type Marca = { logo: string; nome: string; link?: string };

export function PartnersCarouselBanner({ data, idioma }: BannerCompProps) {
  const title = txt(data, "title", idioma);
  const marcas: Marca[] = Array.isArray(data.marcas)
    ? (data.marcas as Record<string, unknown>[])
        .map((m) => ({ logo: img(m.logo), nome: str(m.nome), link: linkBanner(m.link, idioma) }))
        .filter((m) => m.logo)
    : [];

  const strip = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState(false);
  const [right, setRight] = useState(false);

  const update = useCallback(() => {
    const el = strip.current;
    setLeft(!!el && el.scrollLeft > 1);
    setRight(!!el && el.scrollWidth - el.clientWidth - el.scrollLeft > 1);
  }, []);

  useEffect(() => {
    update();
    const el = strip.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [update, marcas.length]);

  const scroll = (dir: -1 | 1) => {
    const el = strip.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  if (marcas.length === 0) return null;

  return (
    <section className="rounded-lg bg-white p-0 text-zinc-800 shadow-sm md:p-6">
      {title ? (
        <header className="flex items-center border-b border-zinc-100 px-3.5 py-4 md:mb-5 md:border-0 md:p-0">
          <h3 className="m-0 text-base font-semibold leading-tight md:text-xl">{title}</h3>
        </header>
      ) : null}
      <div className="relative">
        <button
          type="button"
          disabled={!left}
          aria-label="Marcas anteriores"
          onClick={() => scroll(-1)}
          className="absolute left-[-12px] top-1/2 z-10 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary shadow-lg transition disabled:pointer-events-none disabled:opacity-0"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          type="button"
          disabled={!right}
          aria-label="Próximas marcas"
          onClick={() => scroll(1)}
          className="absolute right-[-12px] top-1/2 z-10 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary shadow-lg transition disabled:pointer-events-none disabled:opacity-0"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
        <div
          ref={strip}
          onScroll={update}
          className="flex min-w-0 max-w-full snap-x snap-mandatory items-center gap-4 overflow-x-auto py-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Marcas"
        >
          {marcas.map((m, i) => {
            const img = (
              <img src={m.logo} alt={m.nome} className="max-h-16 w-full object-contain" />
            );
            const cls =
              "block w-32 shrink-0 snap-center opacity-60 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0 md:w-48";
            return m.link ? (
              <a key={i} href={m.link} aria-label={m.nome} className={cls}>
                {img}
              </a>
            ) : (
              <div key={i} className={cls}>
                {img}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
