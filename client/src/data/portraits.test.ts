import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { portraits } from "@/data/portraits";
import { scientists } from "@/data/scientists";

const comRetrato = scientists.filter(s => s.slug !== "helcy-galindo");

describe("retratos", () => {
  it.each(comRetrato.map(s => [s.slug, s]))(
    "%s tem foto no site e descrição própria",
    (slug, s) => {
      expect(existsSync(`client/public${s.localImage}`)).toBe(true);
      expect(portraits[slug].description.length).toBeGreaterThan(30);
    }
  );

  it("não repete a foto nem a descrição de outra pessoa", () => {
    const fotos = scientists.map(s => s.localImage);
    const textos = Object.values(portraits).map(p => p.description);
    expect(new Set(fotos).size).toBe(fotos.length);
    expect(new Set(textos).size).toBe(textos.length);
  });

  it("todo crédito traz autoria, licença e página de origem", () => {
    for (const { credit } of Object.values(portraits)) {
      if (!credit) continue;
      expect(credit.author).toBeTruthy();
      expect(credit.license).toBeTruthy();
      expect(credit.source).toMatch(/^https:\/\//);
    }
  });
});
