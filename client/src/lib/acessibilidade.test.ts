import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fieldColors, scientists } from "@/data/scientists";

// Conta de contraste da WCAG 2: 4,5 é o mínimo para texto pequeno.
function brilho(cor: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(cor.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contraste = (texto: string, fundo: string) => {
  const [a, b] = [brilho(texto), brilho(fundo)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
};

describe("leitura nas páginas", () => {
  it.each(scientists.map((s) => [s.name, s.glowColor]))(
    "a cor de %s aparece bem como texto",
    (_, cor) => expect(contraste(cor, "#0F0F1F")).toBeGreaterThanOrEqual(4.5),
  );

  it.each(Object.entries(fieldColors))(
    "a cor da área %s aparece bem como texto",
    (_, cor) => expect(contraste(cor, "#080D18")).toBeGreaterThanOrEqual(4.5),
  );

  it("deixa ampliar a tela no celular", () => {
    const html = readFileSync("client/index.html", "utf8");
    expect(html).not.toMatch(/maximum-scale|user-scalable/);
  });
});
