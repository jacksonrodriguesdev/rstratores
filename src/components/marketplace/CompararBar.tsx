import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { GitCompare, X } from "lucide-react";
import { getComparar, limparComparar, EVENTO_COMPARAR } from "@/lib/comparar";

// Barra flutuante que aparece quando há máquinas marcadas para comparar.
export function CompararBar({ es }: { es: boolean }) {
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => {
    const sync = () => setIds(getComparar());
    sync();
    window.addEventListener(EVENTO_COMPARAR, sync);
    return () => window.removeEventListener(EVENTO_COMPARAR, sync);
  }, []);

  if (ids.length === 0) return null;

  return (
    <div className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full bg-slate-900 px-3 py-2 text-sm text-white shadow-xl md:bottom-5">
      <span className="flex items-center gap-1.5 pl-1 font-semibold">
        <GitCompare className="h-4 w-4" /> {ids.length} {es ? "para comparar" : "para comparar"}
      </span>
      <Link
        to="/comparar"
        className="rounded-full bg-emerald-600 px-4 py-1.5 font-bold hover:bg-emerald-500"
      >
        {es ? "Comparar" : "Comparar"}
      </Link>
      <button
        onClick={limparComparar}
        aria-label={es ? "Vaciar" : "Limpar"}
        className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
