// Cores e nomes dos status das campanhas de e-mail (lista e editor)
export const COR_STATUS: Record<string, string> = {
  RASCUNHO: "bg-zinc-100 text-zinc-700",
  AGENDADA: "bg-sky-100 text-sky-800",
  ENVIANDO: "bg-amber-100 text-amber-800",
  TESTANDO: "bg-violet-100 text-violet-800",
  ENVIADA: "bg-emerald-100 text-emerald-800",
  ERRO: "bg-red-100 text-red-700",
};
export const ROTULO_STATUS: Record<string, string> = {
  RASCUNHO: "Rascunho",
  AGENDADA: "Agendada",
  ENVIANDO: "Enviando…",
  TESTANDO: "Testando A/B…",
  ENVIADA: "Enviada",
  ERRO: "Erro",
};
