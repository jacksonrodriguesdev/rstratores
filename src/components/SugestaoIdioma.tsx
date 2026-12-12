import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { X } from "lucide-react";
import { BandeiraBrasil, BandeiraUruguay } from "@/components/Bandeiras";
import { useIdioma } from "@/lib/idioma";
import { trocarIdioma } from "@/components/SeletorIdioma";

// Faixa no topo para trocar de idioma, decidida pelo PAÍS DO IP (não pelo navegador: muito
// uruguaio tem o celular em português e muito brasileiro da fronteira tem fuso do Uruguai):
// - página em espanhol + visitante no Brasil  -> "Ver em português, com preço em R$"
// - página /pt         + visitante no Uruguai -> "Ver en español, con precios en $U"
// Sem redirecionar sozinho (atrapalha o Google e quem escolheu de propósito). Some na sessão
// ao fechar e para sempre depois de escolher um idioma no seletor.
const ESCOLHIDO = "idioma_escolhido";
const FECHADO = "idioma_faixa_fechada"; // sessionStorage: volta na próxima visita
const PAIS = "ap_pais"; // sessionStorage: uma consulta por sessão

function ler(area: "local" | "session", k: string) {
  try {
    return (area === "local" ? localStorage : sessionStorage).getItem(k);
  } catch {
    return "x"; // sem armazenamento: não incomoda
  }
}

async function paisDoVisitante(): Promise<string> {
  const salvo = ler("session", PAIS);
  if (salvo !== null) return salvo;
  const r = await fetch("/api/public/pais")
    .then((x) => x.json())
    .catch(() => ({ pais: null }));
  const pais = typeof r?.pais === "string" ? r.pais : "";
  try {
    sessionStorage.setItem(PAIS, pais);
  } catch {
    /* modo privado */
  }
  return pais;
}

// Páginas onde a faixa não faz sentido (admin, áreas só do Uruguai, telas de app)
const SEM_FAIXA =
  /^\/(admin|login|despachante|convite-despachante|catalogos\/ver\/|empresas|avaliar|pedido)/;

export function SugestaoIdioma() {
  const idioma = useIdioma();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [pais, setPais] = useState<string | null>(null);
  const [fechado, setFechado] = useState(false);

  useEffect(() => {
    const escolhido = ler("local", ESCOLHIDO);
    // Já escolheu o idioma desta página: respeita
    if (escolhido === idioma || ler("session", FECHADO)) return;
    let vivo = true;
    paisDoVisitante().then((p) => vivo && setPais(p));
    return () => {
      vivo = false;
    };
  }, [idioma]);

  const paraPt = idioma === "es" && pais === "BR";
  const paraEs = idioma === "pt" && pais === "UY";
  if (fechado || (!paraPt && !paraEs) || SEM_FAIXA.test(pathname)) return null;

  const fechar = () => {
    try {
      sessionStorage.setItem(FECHADO, "1");
    } catch {
      /* modo privado */
    }
    setFechado(true);
  };
  const peca = pathname.startsWith("/produto/");

  // Presa embaixo (o cabeçalho é fixo no topo), logo acima da barra de abas do celular
  return (
    <div
      role="region"
      data-faixa-idioma
      aria-label={paraPt ? "Ver o site em português" : "Ver el sitio en español"}
      className="fixed inset-x-0 bottom-[var(--barra-inferior,0px)] z-[90] bg-zinc-900 text-white shadow-[0_-4px_20px_rgba(0,0,0,0.25)] animate-in slide-in-from-bottom-4"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2 text-sm">
        {paraPt ? (
          <BandeiraBrasil className="h-4 w-6 shrink-0 rounded-sm" />
        ) : (
          <BandeiraUruguay className="h-4 w-6 shrink-0 rounded-sm" />
        )}
        <button
          onClick={() => trocarIdioma(paraPt ? "pt" : "es")}
          className="min-w-0 flex-1 text-left leading-tight"
        >
          {paraPt ? (
            <>
              <b>Está no Brasil?</b>{" "}
              <span className="hidden text-white/80 sm:inline">
                {peca
                  ? "Veja esta peça em português, com preço em R$."
                  : "Veja o site em português, com preços em R$."}
              </span>
            </>
          ) : (
            <>
              <b>¿Estás en Uruguay?</b>{" "}
              <span className="hidden text-white/80 sm:inline">
                Mirá el sitio en español, con precios en $U.
              </span>
            </>
          )}
        </button>
        <button
          onClick={() => trocarIdioma(paraPt ? "pt" : "es")}
          className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white hover:bg-primary/90"
        >
          {paraPt ? "Ver em português" : "Ver en español"}
        </button>
        <button
          onClick={fechar}
          aria-label={paraPt ? "Fechar" : "Cerrar"}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
