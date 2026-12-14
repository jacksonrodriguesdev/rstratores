// Flash Sale (port de FlashSaleBanner.vue do Avenida): banner de impacto com contagem
// regressiva + carrossel de ofertas do catálogo.
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { resolverProdutosBanner } from "../../lib/banners/banners";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, num, str, img, type BannerCompProps } from "./_util";
import { ProdutoCard } from "./ProdutoCard";

const z2 = (n: number) => String(Math.max(0, n)).padStart(2, "0");

function useContagem(fim: string) {
  const alvo = fim ? new Date(fim).getTime() : 0;
  const [restante, setRestante] = useState(() => Math.max(0, alvo - Date.now()));
  useEffect(() => {
    if (!alvo) return;
    const t = setInterval(() => setRestante(Math.max(0, alvo - Date.now())), 1000);
    return () => clearInterval(t);
  }, [alvo]);
  const s = Math.floor(restante / 1000);
  return {
    dias: z2(Math.floor(s / 86400)),
    horas: z2(Math.floor((s % 86400) / 3600)),
    min: z2(Math.floor((s % 3600) / 60)),
    seg: z2(s % 60),
  };
}

const Caixa = ({ v, r }: { v: string; r: string }) => (
  <div className="flex h-16 w-16 flex-col items-center justify-center rounded-lg bg-white text-zinc-900 shadow-2xl md:h-20 md:w-20">
    <span className="text-2xl font-black md:text-3xl">{v}</span>
    <span className="text-[10px] font-bold uppercase md:text-xs">{r}</span>
  </div>
);

export function FlashSaleBanner({ data, idioma }: BannerCompProps) {
  const bgImage = img(data.bg_image);
  const bgColor = str(data.bg_color) || "#ef4444";
  const title =
    txt(data, "title", idioma) || (idioma === "pt" ? "Oferta Relâmpago!" : "¡Oferta Flash!");
  const subtitle = txt(data, "subtitle", idioma);
  const href = linkBanner(data.link_url, idioma);
  const limit = num(data.limit, 12);
  const c = useContagem(str(data.end_date));

  const { data: produtos = [] } = useQuery({
    queryKey: ["banner-produtos", { fonte: "ofertas", limit }],
    queryFn: () => resolverProdutosBanner({ data: { fonte: "ofertas", limit } }),
  });

  const sep = <span className="animate-pulse text-2xl font-bold text-white md:text-4xl">:</span>;
  const cabecalho = (
    <div
      className="relative block w-full overflow-hidden"
      style={bgImage ? undefined : { backgroundColor: bgColor }}
    >
      {bgImage ? (
        <>
          <div
            className="absolute inset-0 z-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${bgImage})` }}
          />
          <div className="absolute inset-0 z-0 bg-black/60" />
        </>
      ) : null}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center justify-between px-4 py-12 text-white md:flex-row md:py-16">
        <div className="mb-8 text-center md:mb-0 md:text-left">
          <h2 className="mb-2 bg-gradient-to-r from-yellow-400 to-red-500 bg-clip-text text-4xl font-black uppercase italic tracking-tighter text-transparent drop-shadow-md md:text-6xl">
            {title}
          </h2>
          {subtitle ? (
            <p className="text-lg font-medium text-zinc-200 md:text-2xl">{subtitle}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-2 font-mono md:gap-4">
          <Caixa v={c.dias} r={idioma === "pt" ? "Dias" : "Días"} />
          {sep}
          <Caixa v={c.horas} r="Hrs" />
          {sep}
          <Caixa v={c.min} r="Min" />
          {sep}
          <Caixa v={c.seg} r="Seg" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex w-full flex-col">
      {href ? (
        <a href={href} className="group block">
          {cabecalho}
        </a>
      ) : (
        cabecalho
      )}
      {produtos.length > 0 ? (
        <div className="w-full border-b border-zinc-100 bg-white py-8 shadow-sm">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]">
              {produtos.map((p) => (
                <div key={p.sku} className="w-48 shrink-0 md:w-56">
                  <ProdutoCard p={p} idioma={idioma} />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
