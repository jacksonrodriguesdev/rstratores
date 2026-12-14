// Vitrine de Marca (port de BrandShowcaseBanner.vue do Avenida): logo + título + botão à
// esquerda e uma grade de produtos da marca à direita (reusa o resolver do catálogo).
import { useQuery } from "@tanstack/react-query";
import { resolverProdutosBanner } from "../../lib/banners/banners";
import { txt } from "../../lib/banners/tipos";
import { linkBanner, num, str, img, type BannerCompProps } from "./_util";
import { ProdutoCard } from "./ProdutoCard";

export function BrandShowcaseBanner({ data, idioma }: BannerCompProps) {
  const title = txt(data, "title", idioma);
  const titleColor = str(data.title_color) || "#111827";
  const bgColor = str(data.background_color) || "#ffffff";
  const logo = img(data.brand_logo);
  const brandLink = linkBanner(data.brand_link, idioma);
  const buttonText =
    txt(data, "brand_button_text", idioma) ||
    (idioma === "pt" ? "Ver todas as peças" : "Ver todos los repuestos");
  const marca = str(data.marca) || null;
  const limit = num(data.limit, 3);

  const { data: produtos = [] } = useQuery({
    queryKey: ["banner-produtos", { fonte: "marca", marca, limit }],
    queryFn: () => resolverProdutosBanner({ data: { fonte: "marca", marca, limit } }),
    enabled: !!marca,
  });

  return (
    <section
      className="relative w-full overflow-hidden rounded-lg py-12 shadow-sm"
      style={{ backgroundColor: bgColor }}
    >
      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-10 px-4 md:flex-row">
        <div className="flex flex-col items-center text-center md:w-1/3 md:items-start md:text-left">
          {logo ? (
            <img src={logo} alt={marca ?? ""} className="mb-6 max-h-24 max-w-full object-contain" />
          ) : null}
          {title ? (
            <h2 className="mb-4 text-3xl font-black" style={{ color: titleColor }}>
              {title}
            </h2>
          ) : null}
          {brandLink ? (
            <a
              href={brandLink}
              className="inline-block rounded bg-zinc-900 px-8 py-3 font-bold text-white transition hover:brightness-95"
            >
              {buttonText}
            </a>
          ) : null}
        </div>
        <div className="grid w-full grid-cols-2 gap-6 sm:grid-cols-3 md:w-2/3">
          {produtos.map((p) => (
            <ProdutoCard key={p.sku} p={p} idioma={idioma} />
          ))}
        </div>
      </div>
    </section>
  );
}
