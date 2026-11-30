import { useEffect, useState } from "react";
import { MaquinaCard } from "@/components/marketplace/MaquinaCard";
import { recomendacionesFn, type AnuncioCard } from "@/lib/marketplace";

export function Recomendadas({ es }: { es: boolean }) {
  const [data, setData] = useState<{ personalizado: boolean; itens: AnuncioCard[] } | null>(null);

  useEffect(() => {
    recomendacionesFn()
      .then((r) => setData(r as { personalizado: boolean; itens: AnuncioCard[] }))
      .catch(() => {});
  }, []);

  if (!data || data.itens.length === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-bold text-slate-800">
        {data.personalizado
          ? es
            ? "Recomendadas para vos"
            : "Recomendadas para você"
          : es
            ? "Te puede interesar"
            : "Pode te interessar"}
      </h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {data.itens.map((a) => (
          <MaquinaCard key={a.id} a={a} es={es} />
        ))}
      </div>
    </section>
  );
}
