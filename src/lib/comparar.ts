// Comparador de máquinas (client, localStorage). Máx 4 por vez.
const CHAVE = "mkt_comparar";
export const EVENTO_COMPARAR = "mkt-comparar-change";
export const MAX_COMPARAR = 4;

export function getComparar(): number[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) || "[]");
    return Array.isArray(v) ? v.filter((x) => Number.isInteger(x)) : [];
  } catch {
    return [];
  }
}

function salvar(ids: number[]) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(ids));
  } catch {
    /* sem localStorage */
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENTO_COMPARAR));
}

export function enComparar(id: number) {
  return getComparar().includes(id);
}

// Retorna {ids, cheio} — cheio=true quando bateu o limite e não adicionou.
export function toggleComparar(id: number): { ids: number[]; cheio: boolean } {
  let ids = getComparar();
  if (ids.includes(id)) {
    ids = ids.filter((x) => x !== id);
  } else {
    if (ids.length >= MAX_COMPARAR) return { ids, cheio: true };
    ids = [...ids, id];
  }
  salvar(ids);
  return { ids, cheio: false };
}

export function removerComparar(id: number) {
  salvar(getComparar().filter((x) => x !== id));
}

export function limparComparar() {
  salvar([]);
}
