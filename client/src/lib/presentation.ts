import { scientists } from "@/data/scientists";
export type PresentationCommand = {
  id: string;
  action:
    | "tour-preview"
    | "tour-control"
    | "context-help"
    | "relative"
    | "page"
    | "scientist"
    | "research"
    | "scroll"
    | "back"
    | "timeline"
    | "game"
    | "answer"
    | "flip"
    | "flip-two"
    | "move"
    | "hint"
    | "next"
    | "check"
    | "replay"
    | "section"
    | "universe"
    | "search"
    | "filter"
    | "timeline-year"
    | "answer-name";
  value?: string;
  issuedAt?: number;
};
export const presentationEvent = "ciencia-delas-command";
export const presentationPages: Record<string, string> = {
  inicio: "/",
  universo: "/universo",
  cientistas: "/cientistas",
  desafios: "/desafios",
  timeline: "/linha-do-tempo",
  helcy: "/cientistas/helcy-galindo",
  comunidade: "/comunidade",
  conquistas: "/conquistas",
  conteudos: "/conteudos",
  genero: "/genero-e-ciencia",
};
export function validCommand(value: unknown): value is PresentationCommand {
  if (!value || typeof value !== "object") return false;
  const c = value as PresentationCommand;
  if (typeof c.id !== "string" || !c.id || c.id.length > 100) return false;
  if (c.action === "tour-preview")
    return /^([a-f0-9-]{36}|preset:(5|8|10))$/.test(c.value ?? "");
  if (c.action === "tour-control")
    return /^(start:[a-f0-9-]{36}|pause|resume|next|previous|skip|end|repeat|summarize|new)$/.test(
      c.value ?? "",
    );
  if (c.action === "context-help") return !c.value;
  if (c.action === "relative")
    return [
      "previous-scientist",
      "other-biologist",
      "other-game",
      "selected-game",
    ].includes(c.value ?? "");
  if (c.action === "page")
    return (
      typeof c.value === "string" && Object.hasOwn(presentationPages, c.value)
    );
  if (c.action === "scientist")
    return scientists.some((s) => s.slug === c.value);
  if (c.action === "universe")
    return [
      "left",
      "right",
      "up",
      "down",
      "zoom-in",
      "zoom-out",
      "reset",
      "legend",
      "close",
    ].includes(c.value ?? "");
  if (c.action === "search")
    return typeof c.value === "string" && c.value.length <= 100;
  if (c.action === "filter")
    return [
      "Todos",
      "Física",
      "Química",
      "Matemática",
      "Computação",
      "Biologia",
      "Astronomia",
      "Medicina",
    ].includes(c.value ?? "");
  if (c.action === "timeline-year")
    return (
      /^\d{4}$/.test(c.value ?? "") &&
      Number(c.value) >= 1800 &&
      Number(c.value) <= 2100
    );
  if (c.action === "scroll")
    return ["next", "previous", "top", "bottom"].includes(c.value ?? "");
  if (c.action === "answer-name")
    return scientists.some((s) => s.slug === c.value);
  if (c.action === "game")
    return (
      ["memoria", "identidade", "cronologia", "taxonomia"].includes(
        c.value ?? "",
      ) || scientists.some((s) => s.slug === c.value)
    );
  if (c.action === "answer" || c.action === "flip")
    return /^[1-8]$/.test(c.value ?? "");
  if (c.action === "flip-two") return /^[1-8],[1-8]$/.test(c.value ?? "");
  if (c.action === "move") return /^[1-7]:(up|down)$/.test(c.value ?? "");
  if (c.action === "section")
    return [
      "biografia",
      "descoberta",
      "barreiras",
      "legado",
      "segredo",
      "fontes",
      "metodo",
      "formacao",
    ].includes(c.value ?? "");
  if (["hint", "next", "check", "replay"].includes(c.action)) return true;
  if (c.action === "research")
    return !c.value || scientists.some((s) => s.slug === c.value);
  if (c.action === "timeline")
    return c.value === "next" || c.value === "previous";
  return c.action === "back";
}
export function parseChannel(input: string): string {
  if (/^v1\.[a-f0-9]{64}\.\d{13}\.[a-f0-9]{64}$/.test(input)) return input;
  const url = new URL(input);
  if (
    url.origin === "https://mulheres-na-ciencia-rho.vercel.app" &&
    url.pathname === "/apresentacao"
  ) {
    const channel = new URLSearchParams(url.hash.slice(1)).get("canal");
    if (channel) return parseChannel(channel);
  }
  throw new Error("Use o link temporário fornecido pela skill Ciência Delas.");
}
