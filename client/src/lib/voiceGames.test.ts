// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { cleanup, render, act } from "@testing-library/react";
import { createElement } from "react";
import { createRequire } from "node:module";
import { GeneralGames } from "@/components/GeneralGames";
import ChallengePlayer from "@/components/ChallengePlayer";
import { challenges } from "@/data/challenges";
import { scientists } from "@/data/scientists";
import { milestones } from "./gameDeck";
import { runGameControl } from "./voiceGame";
import { readVoiceView } from "./voiceView";
const require = createRequire(import.meta.url);
const { parseSequence } = require("../../../alexa/lambda/commands.js");
afterEach(() => {
  cleanup();
  localStorage.clear();
});
async function command(action: string, value?: string) {
  let result = "";
  await act(async () => {
    result = await runGameControl(action, value);
  });
  return result;
}
function choice(text: string) {
  const target = [
    ...document.querySelectorAll<HTMLElement>("[data-voice-choice]"),
  ].find((e) => e.textContent?.includes(text));
  if (!target) throw new Error("Choice absent: " + text);
  return target.dataset.voiceChoice!;
}
for (const data of challenges)
  it(`voz completa as três etapas de ${data.slug}`, async () => {
    render(createElement(ChallengePlayer, { slug: data.slug }));
    await command("hint");
    expect(document.querySelectorAll(".clue-list li").length).toBe(2);
    await command("answer-name", data.slug);
    expect(document.querySelector(".answer-correct")).not.toBeNull();
    expect(await command("answer", "1")).toContain("bloqueado");
    await command("next");
    await command("answer", choice(data.options[data.correct]));
    await command("next");
    await command(
      "answer",
      choice(data.applicationOptions[data.applicationCorrect]),
    );
    await command("next");
    expect(document.body.textContent).toContain("Investigação concluída");
    await command("replay");
    expect(document.querySelectorAll("[data-voice-choice]").length).toBe(4);
  });
it("quem é a cientista aceita nomes, erros, pistas e cinco rodadas", async () => {
  render(createElement(GeneralGames, { mode: "identidade" }));
  for (let round = 0; round < 5; round++) {
    await command("hint");
    const hints = document.querySelector(".clue-list")!.textContent!;
    const scientist =
      scientists.find((s) => hints.includes(s.contribution)) ||
      scientists.find((s) => hints.includes(s.name));
    // Try the visible alternatives; game feedback decides correctness without bypassing it.
    let solved = false;
    for (let n = 1; n <= 4; n++) {
      await command("answer", String(n));
      if (document.querySelector(".answer-correct")) {
        solved = true;
        break;
      }
      expect(
        document.querySelector(".challenge-feedback")!.textContent,
      ).toContain("Ainda não");
    }
    expect(solved).toBe(true);
    await command("next");
  }
  expect(document.body.textContent).toContain("Atividade concluída");
  await command("replay");
  expect(document.querySelectorAll("[data-voice-choice]").length).toBe(4);
});
it("memória usa números estáveis e completa os quatro pares", async () => {
  render(createElement(GeneralGames, { mode: "memoria" }));
  expect(
    readVoiceView().options.every((s) => s.startsWith("Virar carta")),
  ).toBe(true);
  expect(await command("flip-two", "1,1")).toContain("diferentes");
  // Reveal every pair of positions until all matches have been registered.
  for (let a = 1; a <= 8; a++)
    for (let b = a + 1; b <= 8; b++) {
      const cards = [
        ...document.querySelectorAll<HTMLButtonElement>("[data-voice-card]"),
      ];
      if (!cards.length) break;
      if (cards[a - 1].disabled || cards[b - 1].disabled) continue;
      await command("flip-two", `${a},${b}`);
      expect(
        document.querySelectorAll(
          '[data-voice-card][aria-pressed="true"] .voice-number',
        ).length,
      ).toBeGreaterThanOrEqual(2);
      expect(await command("flip", "1")).toContain("bloqueado");
      await command("next");
    }
  expect(document.body.textContent).toContain("Atividade concluída");
});
it("cronologia move itens atuais, respeita bordas e confere", async () => {
  render(createElement(GeneralGames, { mode: "cronologia" }));
  expect(await command("move", "1:up")).toContain("bloqueado");
  await command("check");
  const sorted = [...milestones].sort((a, b) => a.year - b.year);
  for (let position = 0; position < sorted.length; position++) {
    const rows = [...document.querySelectorAll(".timeline-game > li")];
    let current = rows.findIndex((r) =>
      r.textContent?.includes(sorted[position].text),
    );
    while (current > position) {
      await command("move", `${current + 1}:up`);
      current--;
    }
  }
  await command("check");
  expect(document.body.textContent).toContain("Atividade concluída");
});
it("taxonomia seleciona evidências e etiquetas sem contornar validação", async () => {
  render(createElement(GeneralGames, { mode: "taxonomia" }));
  await command("answer", "4");
  await command("check");
  expect(document.body.textContent).toContain("Escolha as três evidências");
  await command("answer", "4");
  for (const n of ["1", "2", "3"]) await command("answer", n);
  await command("check");
  expect(document.querySelectorAll("[data-voice-choice]").length).toBe(6);
  for (const n of ["1", "4", "5"]) await command("answer", n);
  await command("check");
  expect(document.body.textContent).toContain("Dossiê concluído");
  await command("replay");
  expect(document.querySelectorAll("[data-voice-choice]").length).toBe(4);
});
it("rejeita ações fora do jogo e respeita cancelamento", async () => {
  expect(await command("flip", "1")).toContain("Abra um jogo");
  render(createElement(GeneralGames, { mode: "memoria" }));
  const signal = new AbortController();
  signal.abort();
  expect(await runGameControl("flip-two", "1,2", signal.signal)).toContain(
    "desconectada",
  );
  expect(document.querySelector('[aria-pressed="true"]')).toBeNull();
});
it("interpreta sequências naturais e rejeita partes desconhecidas atomicamente", () => {
  expect(
    parseSequence(
      "mostra helcy aí bixo e abre pesquisa e desce e abre conquistas",
    ).commands,
  ).toHaveLength(4);
  expect(parseSequence("abre o segredo de Ada Lovelace").commands).toEqual([
    { action: "research", value: "ada-lovelace" },
    { action: "section", value: "segredo" },
  ]);
  expect(
    parseSequence("joga memória e vira cartas um e cinco").commands,
  ).toEqual([
    { action: "game", value: "memoria" },
    { action: "flip-two", value: "1,5" },
  ]);
  expect(
    parseSequence("mostra helcy e abre uma coisa inexistente").error,
  ).toBeTruthy();
  expect(parseSequence("mostra gênero e ciência").commands).toEqual([
    { action: "page", value: "genero" },
  ]);
});

it("duas cartas não alteram uma jogada que já tem carta aberta", async () => {
  render(createElement(GeneralGames, { mode: "memoria" }));
  await command("flip", "1");
  expect(await command("flip-two", "2,3")).toContain("Já existe uma carta");
  expect(document.querySelectorAll('[data-voice-open="true"]').length).toBe(1);
});

it("combina ações de jogos mantendo a ordem", () => {
  expect(
    parseSequence("joga memória e vira cartas um e cinco e tentar outro par")
      .commands,
  ).toEqual([
    { action: "game", value: "memoria" },
    { action: "flip-two", value: "1,5" },
    { action: "next" },
  ]);
  expect(parseSequence("responde um e próxima etapa").commands).toEqual([
    { action: "answer", value: "1" },
    { action: "next" },
  ]);
});

it("preserva o nome Antes ou depois ao separar sequências", () => {
  expect(parseSequence("joga antes ou depois").commands).toEqual([
    { action: "game", value: "cronologia" },
  ]);
  expect(
    parseSequence("joga antes ou depois e move item dois para cima").commands,
  ).toEqual([
    { action: "game", value: "cronologia" },
    { action: "move", value: "2:up" },
  ]);
  expect(parseSequence("mostra Helcy depois abre pesquisa").commands).toEqual([
    { action: "scientist", value: "helcy-galindo" },
    { action: "research" },
  ]);
});
