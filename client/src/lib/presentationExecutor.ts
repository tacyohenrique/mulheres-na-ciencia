import { runTourCommand } from "./tourBridge";
import {
  presentationEvent,
  presentationPages,
  validCommand,
  type PresentationCommand,
} from "@/lib/presentation";
import { commandPath } from "@/lib/presentationReceipt";
import {
  readPresentation,
  savePresentation,
  removePresentation,
} from "@/lib/presentationStorage";
import { runGameControl } from "@/lib/voiceGame";
import { scientists } from "@/data/scientists";

export async function executePresentationCommand(
  command: PresentationCommand,
  environment: {
    navigate: (path: string) => void;
    locationRef: { current: string };
    selected: { current: string | null };
    signal: AbortSignal;
    feedback: (text: string) => void;
  },
) {
  const { navigate, locationRef, selected, signal, feedback } = environment;
  const controller = { signal };
  const stopped = () => signal.aborted;
  const behavior: ScrollBehavior = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches
    ? "auto"
    : "smooth";
  if (command.action === "relative") {
    const current = readPresentation("presentation-selected");
    let slug: string | undefined;
    if (command.value === "selected-game") {
      if (!current || !scientists.some((s) => s.slug === current)) {
        feedback("Qual cientista você quer usar no desafio?");
        return;
      }
      await executePresentationCommand(
        { id: command.id, action: "game", value: current },
        environment,
      );
      return;
    }
    if (command.value === "previous-scientist") {
      try {
        const history = JSON.parse(
          readPresentation("presentation-scientist-history") || "[]",
        );
        slug = Array.isArray(history)
          ? [...history]
              .reverse()
              .find(
                (s) => s !== current && scientists.some((c) => c.slug === s),
              )
          : undefined;
      } catch {}
    } else if (command.value === "other-biologist") {
      const biologists = scientists.filter(
        (s) => s.fieldCategory === "Biologia",
      );
      slug =
        biologists[
          (biologists.findIndex((s) => s.slug === current) + 1) %
            biologists.length
        ]?.slug;
    } else {
      const games = ["memoria", "identidade", "cronologia", "taxonomia"];
      const currentGame = document
        .querySelector("[data-voice-game]")
        ?.getAttribute("data-voice-game");
      await executePresentationCommand(
        {
          id: command.id,
          action: "game",
          value: games[(games.indexOf(currentGame || "") + 1) % games.length],
        },
        environment,
      );
      return;
    }
    if (!slug) {
      feedback("Selecione uma cientista primeiro para usar essa referência.");
      return;
    }
    await executePresentationCommand(
      { id: command.id, action: "research", value: slug },
      environment,
    );
    return;
  }
  if (command.action.startsWith("tour-") || command.action === "context-help") {
    const result = await runTourCommand(command, signal);
    if (result !== "Ação realizada no jogo.") feedback(result);
    return;
  }
  if (command.action === "page") {
    if (command.value !== "timeline")
      removePresentation("presentation-timeline");
    navigate(presentationPages[command.value!]);
  } else if (command.action === "scientist") {
    removePresentation("presentation-timeline");
    selected.current = command.value!;
    savePresentation("presentation-selected", command.value!);
    if (locationRef.current !== "/universo") navigate("/universo");
  } else if (
    ["universe", "search", "filter", "timeline-year"].includes(command.action)
  ) {
    const path =
      command.action === "universe"
        ? "/universo"
        : command.action === "timeline-year"
          ? "/linha-do-tempo"
          : "/cientistas";
    if (locationRef.current !== path) navigate(path);
    const deadline = Date.now() + 5000;
    while (
      !document.querySelector(`[data-voice-page="${path}"]`) &&
      Date.now() < deadline &&
      !stopped()
    )
      await new Promise((resolve) => setTimeout(resolve, 50));
    if (stopped()) return;
  } else if (command.action === "game") {
    const isScientist = scientists.some((s) => s.slug === command.value);
    navigate(
      `/desafios?${isScientist ? "cientista" : "jogo"}=${command.value}`,
    );
    window.scrollTo({ top: 0 });
  } else if (
    [
      "answer",
      "answer-name",
      "flip",
      "flip-two",
      "move",
      "hint",
      "next",
      "check",
      "replay",
    ].includes(command.action)
  ) {
    const deadline = Date.now() + 5000;
    while (
      !document.querySelector("[data-voice-game]") &&
      Date.now() < deadline &&
      !stopped()
    )
      await new Promise((resolve) => setTimeout(resolve, 50));
    if (stopped()) return;
    feedback(
      await runGameControl(command.action, command.value, controller.signal),
    );
    return;
  } else if (command.action === "section") {
    const context =
      readPresentation("presentation-selected") ?? selected.current;
    if (
      context &&
      !locationRef.current.startsWith("/cientistas/") &&
      locationRef.current !== "/comunidade"
    )
      navigate("/cientistas/" + context);
    const sectionName =
      context === "helcy-galindo" && command.value === "biografia"
        ? "formacao"
        : command.value!;
    const deadline = Date.now() + 5000;
    while (
      !document.querySelector(`[data-voice-section="${sectionName}"]`) &&
      !document.getElementById(sectionName) &&
      Date.now() < deadline &&
      !stopped()
    )
      await new Promise((resolve) => setTimeout(resolve, 50));
    if (stopped()) return;
    const target =
      document.querySelector(`[data-voice-section="${sectionName}"]`) ??
      document.getElementById(sectionName);
    if (!target) {
      feedback("Essa seção não está disponível nesta página.");
      return;
    }
    target.scrollIntoView({ behavior, block: "start" });
    if (command.value === "segredo")
      target.querySelector<HTMLElement>("[data-voice-unlock]")?.click();
  } else if (command.action === "research") {
    if (command.value) {
      selected.current = command.value;
      savePresentation("presentation-selected", command.value);
    }
    removePresentation("presentation-timeline");
    const context =
      readPresentation("presentation-selected") ?? selected.current;
    if (context) {
      selected.current = context;
      navigate("/cientistas/" + context);
    } else {
      feedback("Selecione uma cientista primeiro.");
      return;
    }
  } else if (command.action === "scroll") {
    if (command.value === "top" || command.value === "bottom")
      window.scrollTo({
        top:
          command.value === "top" ? 0 : document.documentElement.scrollHeight,
        behavior,
      });
    else
      window.scrollBy({
        top: (command.value === "next" ? 1 : -1) * window.innerHeight * 0.65,
        behavior,
      });
  } else if (command.action === "back") {
    removePresentation("presentation-timeline");
    window.history.back();
  } else if (command.action === "timeline") {
    let pending: PresentationCommand[] = [];
    try {
      const stored = JSON.parse(
        readPresentation("presentation-timeline") ?? "[]",
      );
      if (Array.isArray(stored)) pending = stored.filter(validCommand);
    } catch {
      /* Ignore corrupt queue. */
    }
    pending.push(command);
    savePresentation(
      "presentation-timeline",
      JSON.stringify(pending.slice(-30)),
    );
    if (locationRef.current !== "/linha-do-tempo") navigate("/linha-do-tempo");
  }
  window.dispatchEvent(new CustomEvent(presentationEvent, { detail: command }));

  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );
  // Lazy routes must settle before the next action in a compound command.
  const deadline = Date.now() + 5000;
  while (
    document.querySelector("[data-voice-loading]") &&
    Date.now() < deadline &&
    !stopped()
  )
    await new Promise((resolve) => setTimeout(resolve, 50));
  const expected = commandPath(command);
  if (
    !stopped() &&
    (document.querySelector("[data-voice-loading]") ||
      (expected && locationRef.current !== expected))
  )
    feedback(
      "A página ainda não confirmou a navegação. Confira a tela antes de continuar.",
    );
}
