import { scientists } from "@/data/scientists";
import { presentationPages, type PresentationCommand } from "./presentation";
export type ExecutionReceipt = {
  id: string;
  status: "processed" | "blocked";
  message: string;
  completedAt: number;
};
export function processedMessage(command: PresentationCommand) {
  const name = scientists.find((s) => s.slug === command.value)?.name;
  const games: Record<string, string> = {
    memoria: "Memória das descobertas",
    identidade: "Quem é a cientista",
    cronologia: "Antes ou depois",
    taxonomia: "Missão taxonomista",
  };
  if (command.action === "tour-preview")
    return "Prévia do percurso aberta. Confira antes de confirmar.";
  if (command.action === "tour-control")
    return command.value?.startsWith("start:")
      ? "Percurso iniciado; acompanhe a etapa na tela."
      : "Controle do percurso aplicado: " +
          ({
            pause: "pausa",
            resume: "continuação",
            next: "próxima etapa",
            previous: "etapa anterior",
            skip: "pular etapa",
            repeat: "repetir etapa",
            end: "encerramento",
            summarize: "resumo",
            new: "nova apresentação",
          }[command.value!] || command.value) +
          ".";
  if (command.action === "context-help")
    return "Exemplos disponíveis nesta tela foram exibidos.";
  if (command.action === "relative")
    return "Referência aplicada à seleção atual.";
  if (command.action === "research")
    return "Pesquisa aberta" + (name ? ": " + name : ".");
  if (command.action === "scientist")
    return "Cientista selecionada no universo" + (name ? ": " + name : ".");
  if (command.action === "game")
    return (
      "Jogo aberto: " +
      (name ? "desafio de " + name : (games[command.value!] ?? command.value)) +
      "."
    );
  if (command.action === "page")
    return (
      "Página aberta: " +
      ({
        inicio: "início",
        timeline: "linha do tempo",
        genero: "gênero e ciência",
        conteudos: "conteúdos",
      }[command.value!] ?? command.value) +
      "."
    );
  if (command.action === "section")
    return "Seção aberta: " + command.value + ".";
  if (command.action === "scroll") return "Rolagem aplicada na página.";
  if (command.action === "filter")
    return "Filtro aplicado: " + command.value + ".";
  if (command.action === "search") return "Busca aplicada no acervo.";
  return (
    "Controle de " +
    (command.action.startsWith("timeline")
      ? "linha do tempo"
      : command.action === "universe"
        ? "universo"
        : "navegação") +
    " processado."
  );
}
export function commandPath(c: PresentationCommand): string | undefined {
  if (c.action === "page") return presentationPages[c.value!];
  if (c.action === "scientist" || c.action === "universe") return "/universo";
  if (c.action === "game") return "/desafios";
  if (c.action === "research" && c.value) return "/cientistas/" + c.value;
  if (c.action === "filter" || c.action === "search") return "/cientistas";
  if (c.action.startsWith("timeline")) return "/linha-do-tempo";
}

export function parseReceipt(raw: string | null): ExecutionReceipt | null {
  try {
    const value = JSON.parse(raw ?? "null");
    if (
      !value ||
      typeof value.id !== "string" ||
      !value.id ||
      value.id.length > 100 ||
      !["processed", "blocked"].includes(value.status) ||
      typeof value.message !== "string" ||
      value.message.length > 300 ||
      !Number.isFinite(value.completedAt) ||
      value.completedAt < 0
    )
      return null;
    return {
      id: value.id,
      status: value.status,
      message: value.message,
      completedAt: value.completedAt,
    };
  } catch {
    return null;
  }
}
