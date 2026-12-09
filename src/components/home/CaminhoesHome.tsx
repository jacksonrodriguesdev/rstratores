// Linha de caminhões na home (e reutilizável no site): aviso "agora temos caminhões" + slider de
// peças. Aparece só quando a linha está ligada no admin (infoCamionesFn.ativa) e some sozinha se
// não houver peças com foto. Conteúdo bilíngue (es/pt).
import { useQuery } from "@tanstack/react-query";
import { Truck, ArrowRight } from "lucide-react";
import { useT } from "@/lib/idioma";
import { infoCamionesFn } from "@/lib/caminhoes";
import { listProducts } from "@/lib/products";
import { ProductRail } from "@/components/home/ProductRail";

// Aviso/banner da linha de caminhões (com a contagem de itens). Reutilizável em qualquer página.
export function AvisoCaminhoes() {
  const { t, idioma, href } = useT();
  const { data: info } = useQuery({
    queryKey: ["camiones-info"],
    queryFn: () => infoCamionesFn(),
    staleTime: 10 * 60 * 1000,
  });
  if (!info?.ativa) return null;
  const n = info.total.toLocaleString(idioma === "pt" ? "pt-BR" : "es-UY");
  // Hub SEO é em espanhol; em português levamos à loja já filtrada.
  const destino = idioma === "pt" ? href("/loja?linha=CAMINHOES") : "/repuestos-camiones";
  return (
    <section className="mx-auto max-w-7xl px-3 pt-6 md:px-4 md:pt-8">
      <a
        href={destino}
        className="group flex flex-col gap-3 overflow-hidden rounded-2xl bg-[#06321b] p-5 text-white ring-1 ring-black/10 transition hover:ring-primary/40 md:flex-row md:items-center md:gap-5 md:p-6"
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/10">
          <Truck className="h-7 w-7" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-extrabold leading-tight md:text-2xl">
            {t(
              "¿Sabías que ahora también tenemos repuestos para camiones?",
              "Você sabia que agora também temos peças de caminhão?",
            )}
          </p>
          <p className="mt-1 text-sm text-white/85 md:text-base">
            {t(
              `Más de ${n} ítems de línea pesada — Mercedes-Benz, Scania, Volvo, Volkswagen, MAN, Iveco, Ford y más.`,
              `Mais de ${n} itens de linha pesada — Mercedes-Benz, Scania, Volvo, Volkswagen, MAN, Iveco, Ford e mais.`,
            )}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 font-bold text-[#06321b]">
          {t("Ver repuestos de camiones", "Ver peças de caminhão")}
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </span>
      </a>
    </section>
  );
}

// Slider (vitrine) de peças de caminhão. Some sozinho se a linha estiver desligada ou sem fotos.
export function VitrineCaminhoes() {
  const { t, href } = useT();
  const { data: info } = useQuery({
    queryKey: ["camiones-info"],
    queryFn: () => infoCamionesFn(),
    staleTime: 10 * 60 * 1000,
  });
  const { data, isLoading } = useQuery({
    queryKey: ["home-vitrine-caminhoes"],
    queryFn: () =>
      listProducts({ linha: "CAMINHOES", hasImage: true, vitrine: true, pageSize: 12 }),
    staleTime: 5 * 60 * 1000,
    enabled: !!info?.ativa,
  });
  if (!info?.ativa) return null;
  const rows = ((data as any)?.rows ?? []) as any[];
  if (!isLoading && !rows.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-3 pt-6 md:px-4 md:pt-8">
      <div className="mb-1 flex items-end justify-between gap-2">
        <h2 className="text-lg font-bold md:text-2xl">
          {t("Repuestos para camiones", "Peças para caminhão")}
        </h2>
        <a
          href={href("/loja?linha=CAMINHOES")}
          className="shrink-0 text-sm font-semibold text-primary"
        >
          {t("Ver todo →", "Ver tudo →")}
        </a>
      </div>
      <p className="mb-3 text-sm text-muted-foreground">
        {t(
          "Motor, frenos, caja de cambios, cabina, suspensión y eléctrica para camiones multimarca.",
          "Motor, freios, caixa de câmbio, cabine, suspensão e elétrica para caminhões multimarca.",
        )}
      </p>
      <ProductRail products={rows} loading={isLoading} />
    </section>
  );
}
