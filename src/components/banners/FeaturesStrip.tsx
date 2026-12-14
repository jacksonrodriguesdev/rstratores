// Barra de Benefícios (port de FeaturesStrip.vue do Avenida): faixa com até 4 benefícios.
import { txt } from "../../lib/banners/tipos";
import { str, img, type BannerCompProps } from "./_util";

export function FeaturesStrip({ data, idioma }: BannerCompProps) {
  const bg = str(data.background_color) || "#f8f9fa";
  const color = str(data.text_color) || "#333333";
  const itens = [1, 2, 3, 4]
    .map((n) => ({
      icon: img(data[`item${n}_icon`]),
      title: txt(data, `item${n}_title`, idioma),
      subtitle: txt(data, `item${n}_subtitle`, idioma),
    }))
    .filter((it) => it.title);

  if (itens.length === 0) return null;

  return (
    <div className="w-full border-y" style={{ backgroundColor: bg }}>
      <div className="mx-auto max-w-7xl px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-4 md:flex-nowrap">
          {itens.map((it, idx) => (
            <div
              key={idx}
              className="grid w-full grid-cols-[32px_minmax(0,1fr)] items-center gap-2 md:flex md:w-auto md:gap-3"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                {it.icon ? <img src={it.icon} className="h-8 w-8 object-contain" alt="" /> : null}
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="break-words text-sm font-bold" style={{ color }}>
                  {it.title}
                </span>
                {it.subtitle ? (
                  <span className="break-words text-xs opacity-80" style={{ color }}>
                    {it.subtitle}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
