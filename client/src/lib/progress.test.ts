import { describe, it, expect, vi } from "vitest";
import {
  parseProgress,
  completeChallenge,
  resetProgress,
  storageWarning,
} from "./progress";
import { challenges } from "../data/challenges";
import { scientists } from "../data/scientists";
describe("progresso e desafios", () => {
  it("recupera armazenamento inválido", () => {
    expect(parseProgress("quebrado").completed).toEqual([]);
    expect(parseProgress('{"version":99,"completed":[]}').completed).toEqual(
      [],
    );
  });
  it("filtra entradas e deduplica conquistas", () => {
    expect(
      parseProgress(
        JSON.stringify({
          version: 1,
          completed: [
            "ada-lovelace:pistas",
            "ada-lovelace:pistas",
            3,
            "invalid",
          ],
        }),
      ).completed,
    ).toEqual(["ada-lovelace:pistas"]);
  });
  it("cobre cada cientista com duas decisões e pistas", () => {
    expect(new Set(challenges.map((c) => c.slug)).size).toBe(scientists.length);
    for (const s of scientists) {
      const c = challenges.find((c) => c.slug === s.slug)!;
      expect(c).toBeDefined();
      expect(c.clues).toHaveLength(3);
      expect(c.options[c.correct]).toBeTruthy();
      expect(c.applicationOptions[c.applicationCorrect]).toBeTruthy();
    }
  });
});

describe("gravação local", () => {
  it("grava, deduplica e limpa sem servidor", () => {
    const setItem = vi.fn();
    vi.stubGlobal("localStorage", { setItem });
    resetProgress();
    completeChallenge("ada-lovelace:pistas");
    completeChallenge("ada-lovelace:pistas");
    expect(setItem).toHaveBeenCalledTimes(2);
    expect(JSON.parse(setItem.mock.calls[1][1]).completed).toEqual([
      "ada-lovelace:pistas",
    ]);
    resetProgress();
    expect(JSON.parse(setItem.mock.calls[2][1]).completed).toEqual([]);
    vi.unstubAllGlobals();
  });
  it("continua a sessão e avisa quando armazenamento é bloqueado", () => {
    vi.stubGlobal("localStorage", {
      setItem() {
        throw new Error("bloqueado");
      },
    });
    expect(() => resetProgress()).not.toThrow();
    expect(() => completeChallenge("marie-curie:pistas")).not.toThrow();
    expect(storageWarning()).toContain("Não foi possível salvar");
    vi.unstubAllGlobals();
  });
});
