import { flushSync } from "react-dom";
import { scientists } from "@/data/scientists";
/** Voice uses the existing controls, so scoring and disabled states stay authoritative. */
export async function runGameControl(
  action: string,
  value?: string,
  signal?: AbortSignal,
): Promise<string> {
  const root = document.querySelector("[data-voice-game]");
  if (!root) return "Abra um jogo primeiro.";
  const click = (selector: string) => {
    if (signal?.aborted) return "Apresentação desconectada.";
    const target = root.querySelector<HTMLButtonElement | HTMLInputElement>(
      selector,
    );
    if (!target) return "Essa ação não está disponível nesta etapa.";
    if (target.disabled)
      return "Esse controle está bloqueado nesta etapa. Confira o resultado na tela.";
    flushSync(() => target.click());
    return "Ação realizada no jogo.";
  };
  if (action === "answer-name") {
    const name = scientists.find((s) => s.slug === value)?.name;
    const target =
      name &&
      [...root.querySelectorAll<HTMLButtonElement>("[data-voice-choice]")].find(
        (e) => e.textContent?.includes(name),
      );
    if (!target)
      return "Essa cientista não está entre as alternativas desta rodada.";
    return click(`[data-voice-choice="${target.dataset.voiceChoice}"]`);
  }
  if (action === "answer" || action === "flip") {
    if (!/^[1-8]$/.test(value ?? ""))
      return "Diga um número que aparece na tela.";
    return click(
      `[data-voice-${action === "flip" ? "card" : "choice"}="${value}"]`,
    );
  }
  if (action === "flip-two") {
    if (!/^[1-8],[1-8]$/.test(value ?? ""))
      return "Diga os números de duas cartas.";
    if (root.querySelector('[data-voice-open="true"]'))
      return "Já existe uma carta aberta. Diga o número de uma segunda carta e depois confira o par.";
    const [a, b] = value!.split(",");
    if (a === b) return "Escolha duas cartas diferentes.";
    const targets = [a, b].map((n) =>
      root.querySelector<HTMLButtonElement>(`[data-voice-card="${n}"]`),
    );
    if (targets.some((t) => !t || t.disabled))
      return "Escolha duas cartas fechadas, antes de conferir o par.";
    if (signal?.aborted) return "Apresentação desconectada.";
    flushSync(() => targets[0]!.click());
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    // React may replace nodes after the first choice; read the current control again.
    return click(`[data-voice-card="${b}"]`);
  }
  if (action === "move") {
    if (!/^[1-7]:(up|down)$/.test(value ?? ""))
      return "Diga o número do item e para cima ou para baixo.";
    return click(`[data-voice-move="${value}"]`);
  }
  if (["hint", "next", "check", "replay"].includes(action))
    return click(`[data-voice-action="${action}"]`);
  return "Comando de jogo desconhecido.";
}
