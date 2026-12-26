import { describe, expect, it } from "vitest";
import { starAction, isTap } from "./universeInteraction";
import { validEvidence } from "@/components/TaxonomyGame";
import { scientists } from "@/data/scientists";
import { challenges } from "@/data/challenges";
import { identityDeck, milestones, contributions } from "./gameDeck";
import { parseProgress } from "./progress";
describe("Helcy e interação do universo", () => {
  it("toque apresenta a cientista antes de abrir", () => {
    expect(starAction(null, "helcy-galindo", "touch")).toBe("preview");
    expect(starAction("helcy-galindo", "helcy-galindo", "touch")).toBe(
      "navigate",
    );
    expect(starAction("helcy-galindo", "ada-lovelace", "touch")).toBe(
      "preview",
    );
    expect(starAction(null, "ada-lovelace", "mouse")).toBe("navigate");
  });
  it("arrastar não é um toque", () => {
    expect(isTap({ x: 0, y: 0 }, { x: 2, y: 3 })).toBe(true);
    expect(isTap({ x: 0, y: 0 }, { x: 7, y: 7 })).toBe(false);
    expect(isTap({ x: 0, y: 0 }, { x: 0, y: 10 })).toBe(false);
  });
  it("exige todas as evidências corretas sem duplicatas", () => {
    expect(validEvidence(["forma", "espiculas", "comparacao"])).toBe(true);
    for (const ids of [
      ["forma"],
      ["forma", "forma", "comparacao"],
      ["forma", "espiculas", "cor"],
      ["forma", "espiculas", "comparacao", "cor"],
    ])
      expect(validEvidence(ids)).toBe(false);
  });
  it("inclui Helcy no acervo e nos jogos sem inventar nascimento", () => {
    expect(scientists).toHaveLength(16);
    expect(
      scientists.find((s) => s.slug === "helcy-galindo")?.birthYear,
    ).toBeUndefined();
    expect(identityDeck(16).some((s) => s.slug === "helcy-galindo")).toBe(true);
    expect(contributions["helcy-galindo"]).toBeTruthy();
    expect(milestones.some((s) => s.year === 2014)).toBe(true);
    expect(challenges.some((s) => s.slug === "helcy-galindo")).toBe(true);
  });
  it("persiste a nova conquista preservando as antigas", () => {
    expect(
      parseProgress(
        JSON.stringify({
          version: 1,
          completed: ["ada-lovelace:pistas", "geral:taxonomia"],
        }),
      ).completed,
    ).toEqual(["ada-lovelace:pistas", "geral:taxonomia"]);
  });
});
