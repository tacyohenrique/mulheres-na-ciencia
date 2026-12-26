import { expect, it } from "vitest";
import { validCommand, parseChannel } from "./presentation";
it("rejeita comandos e cientistas desconhecidas", () => {
  expect(
    validCommand({ id: "1", action: "scientist", value: "helcy-galindo" }),
  ).toBe(true);
  expect(
    validCommand({ id: "1", action: "scientist", value: "inexistente" }),
  ).toBe(false);
  expect(
    validCommand({ id: "1", action: "page", value: "https://example.com" }),
  ).toBe(false);
  expect(validCommand({ id: "1", action: "scroll", value: "delete" })).toBe(
    false,
  );
});
it("aceita somente canal temporário ou link da apresentação", () => {
  const channel = "v1." + "a".repeat(64) + ".1791064800000." + "b".repeat(64);
  expect(parseChannel(channel)).toBe(channel);
  expect(
    parseChannel(
      "https://mulheres-na-ciencia-rho.vercel.app/apresentacao#canal=" +
        channel,
    ),
  ).toBe(channel);
  for (const bad of [
    "http://localhost:3000",
    "https://example.com/",
    "v1.a.123.b",
  ])
    expect(() => parseChannel(bad)).toThrow();
});
it("não aceita propriedades herdadas como páginas", () => {
  for (const value of ["toString", "constructor", "__proto__"])
    expect(validCommand({ id: "1", action: "page", value })).toBe(false);
});
