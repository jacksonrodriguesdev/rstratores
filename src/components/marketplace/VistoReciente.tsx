import { useEffect, useState } from "react";
import { MaquinaCard } from "@/components/marketplace/MaquinaCard";
import { porIdsFn, type AnuncioCard } from "@/lib/marketplace";

const CHAVE = "mkt_vistos";

export function registrarVisto(id: number) {
  try {
    const atual: number[] = JSON.parse(localStorage.getItem(CHAVE) || "[]");
    const novo = [id, ...atual.filter((x) => x !== id)].slice(0, 12);
    localStorage.setItem(CHAVE, JSON.stringify(novo));
  } catch {
    /* sem localStorage */
  }
}

export function VistoReciente({ es, exceptoId }: { es: boolean; exceptoId?: number }) {
  const [itens, setItens] = useState<AnuncioCard[]>([]);

  useEffect(() => {
    let ids: number[] = [];
    try {
      ids = JSON.parse(localStorage.getItem(CHAVE) || "[]");
    } catch {
      ids = [];
    }
    if (exceptoId) ids = ids.filter((x) => x !== exceptoId);
    ids = ids.slice(0, 8);
    if (!ids.length) return;
    porIdsFn({ data: { ids } })
      .then((r) => setItens(r as AnuncioCard[]))
      .catch(() => {});
  }, [exceptoId]);

  if (itens.length === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-bold text-slate-800">
        {es ? "Visto recientemente" : "Visto recentemente"}
      </h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {itens.map((a) => (
          <MaquinaCard key={a.id} a={a} es={es} />
        ))}
      </div>
    </section>
  );
}
