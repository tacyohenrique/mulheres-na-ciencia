export function readVoiceView() {
  const game = document.querySelector("[data-voice-game]");
  const clean = (value: string | null | undefined, length = 700) =>
    (value ?? "").replace(/\s+/g, " ").trim().slice(0, length);
  const options = game
    ? [...game.querySelectorAll<HTMLElement>("[data-voice-choice]")].map(
        (e) => {
          const text =
            e instanceof HTMLInputElement
              ? e.closest("label")?.textContent
              : e.textContent;
          return clean(`${e.dataset.voiceChoice}: ${text ?? ""}`, 250);
        },
      )
    : [];
  const cards = game
    ? [...game.querySelectorAll<HTMLButtonElement>("[data-voice-card]")].map(
        (e) => clean(e.getAttribute("aria-label"), 250),
      )
    : [];
  const enabled = (selector: string) =>
    [
      ...(game?.querySelectorAll<HTMLButtonElement | HTMLInputElement>(
        selector,
      ) ?? []),
    ].filter((e) => !e.disabled);
  const controls = game
    ? [
        ...(enabled("[data-voice-card]").length
          ? [`Vira carta ${enabled("[data-voice-card]")[0].dataset.voiceCard}`]
          : []),
        ...(enabled("[data-voice-choice]").length
          ? [
              `Responde opção ${enabled("[data-voice-choice]")[0].dataset.voiceChoice}`,
            ]
          : []),
        ...enabled("[data-voice-action]")
          .map(
            (e) =>
              ({
                hint: "Outra pista",
                next: "Próxima etapa",
                check: "Conferir jogo",
                replay: "Reiniciar jogo",
              })[e.dataset.voiceAction || ""],
          )
          .filter((v): v is string => !!v),
      ].slice(0, 3)
    : [];
  return {
    controls,
    game: game?.getAttribute("data-voice-game") ?? "",
    title: clean(
      game?.querySelector("h2")?.textContent ??
        document.querySelector("main h1, h1")?.textContent,
      200,
    ),
    question: clean(
      game?.querySelector("[data-voice-question]")?.textContent ??
        (game
          ? [
              game.querySelector("h2")?.textContent,
              game.querySelector("h2 + p")?.textContent,
            ]
              .filter(Boolean)
              .join(". ")
          : ""),
    ),
    clues: clean(
      game?.querySelector(".clue-list, .taxonomy-record")?.textContent,
    ),
    options: [
      ...options,
      ...cards,
      ...(game
        ? [...game.querySelectorAll<HTMLElement>("[data-voice-item]")].map(
            (e) =>
              clean(
                `${e.dataset.voiceItem}: ${e.querySelector("span")?.textContent}`,
                250,
              ),
          )
        : []),
    ].slice(0, 8),
    feedback: clean(
      game?.querySelector('.challenge-feedback, [role="status"]')?.textContent,
    ),
  };
}
