// Botão "?" que inicia o tour guiado da página. Na primeira visita, começa sozinho
// (guarda no navegador para não repetir). Depois, fica disponível para refazer.
import { useEffect } from "react";
import { HelpCircle } from "lucide-react";
import { iniciarTour, type PassoTour } from "@/lib/tour";
import { cn } from "@/lib/utils";

export function BotaoTour({
  id,
  passos,
  autoInicio = true,
  className,
}: {
  id: string; // identificador da página (ex.: "central") para lembrar que já viu
  passos: PassoTour[];
  autoInicio?: boolean;
  className?: string;
}) {
  useEffect(() => {
    if (!autoInicio) return;
    const chave = `tour-visto-${id}`;
    let visto = true;
    try {
      visto = !!localStorage.getItem(chave);
    } catch {
      /* ignora */
    }
    if (visto) return;
    const t = setTimeout(() => {
      iniciarTour(passos);
      try {
        localStorage.setItem(chave, "1");
      } catch {
        /* ignora */
      }
    }, 800); // espera a página montar
    return () => clearTimeout(t);
  }, [id, autoInicio, passos]);

  return (
    <button
      type="button"
      onClick={() => iniciarTour(passos)}
      title="Fazer o tour desta página"
      aria-label="Fazer o tour desta página"
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-3 text-sm font-semibold text-primary transition hover:bg-primary/10",
        className,
      )}
    >
      <HelpCircle className="h-4 w-4" /> Tour
    </button>
  );
}
