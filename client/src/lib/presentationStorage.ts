const fallback = new Map<string, string>();
export function readPresentation(key: string) {
  try {
    return sessionStorage.getItem(key) ?? fallback.get(key) ?? null;
  } catch {
    return fallback.get(key) ?? null;
  }
}
export function savePresentation(key: string, value: string) {
  if (key === "presentation-selected" && value !== readPresentation(key)) {
    let history: string[] = [];
    try {
      const stored = JSON.parse(
        readPresentation("presentation-scientist-history") || "[]",
      );
      if (Array.isArray(stored))
        history = stored.filter((v) => typeof v === "string");
    } catch {}
    const old = readPresentation(key);
    if (old && history.at(-1) !== old) history.push(old);
    savePresentation(
      "presentation-scientist-history",
      JSON.stringify(history.slice(-16)),
    );
  }
  fallback.set(key, value);
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* Apresentação continua em memória. */
  }
}
export function removePresentation(key: string) {
  fallback.delete(key);
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* Sem persistência neste navegador. */
  }
}

export function readSeen() {
  try {
    const ids = JSON.parse(readPresentation("presentation-seen") ?? "[]");
    return new Set<string>(
      Array.isArray(ids)
        ? ids.filter((i) => typeof i === "string").slice(-60)
        : [],
    );
  } catch {
    return new Set<string>();
  }
}
