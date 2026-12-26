import { useSyncExternalStore } from "react";
const KEY = "ciencia-delas-progress-v1";
export type Progress = { version: 1; completed: string[] };
let snapshot: Progress = { version: 1, completed: [] };
let warning = "";
const listeners = new Set<() => void>();
export function parseProgress(raw: string | null): Progress {
  try {
    const value = JSON.parse(raw || "null");
    if (value?.version === 1 && Array.isArray(value.completed))
      return {
        version: 1,
        completed: [
          ...new Set<string>(
            value.completed.filter(
              (id: unknown) =>
                typeof id === "string" &&
                /^(?:[a-z-]+:(?:pistas|investigar|aplicar)|geral:(?:identidade|memoria|cronologia|taxonomia))$/.test(
                  id,
                ),
            ),
          ),
        ],
      };
  } catch {
    /* invalid storage is recoverable */
  }
  return { version: 1, completed: [] };
}
if (typeof window !== "undefined") {
  try {
    snapshot = parseProgress(localStorage.getItem(KEY));
  } catch {
    warning =
      "Este navegador não permite salvar o progresso. Suas conquistas ficarão nesta sessão.";
  }
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      snapshot = parseProgress(e.newValue);
      listeners.forEach((fn) => fn());
    }
  });
}
function save(next: Progress) {
  snapshot = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    warning = "";
  } catch {
    warning =
      "Não foi possível salvar neste navegador. Suas conquistas ficam disponíveis enquanto esta página estiver aberta.";
  }
  listeners.forEach((fn) => fn());
}
export function completeChallenge(id: string) {
  if (!snapshot.completed.includes(id))
    save({ ...snapshot, completed: [...snapshot.completed, id] });
}
export function resetProgress() {
  save({ version: 1, completed: [] });
}
export function storageWarning() {
  return warning;
}
export function useProgress() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    () => snapshot,
  );
}
