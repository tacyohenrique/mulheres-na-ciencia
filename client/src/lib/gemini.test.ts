import { afterEach, expect, it, vi } from "vitest";
import {
  interpretGemini,
  validAiCommand,
  validateAiResult,
} from "../../../api/_lib/gemini.js";
afterEach(() => vi.unstubAllEnvs());
const result = (commands: any[]) => ({
  status: "ok",
  commands,
  clarification: "",
});
it("valida catálogo, índices e sequências completas", () => {
  expect(
    validateAiResult(
      result([
        { action: "research", value: "helcy-galindo" },
        { action: "section", value: "descoberta" },
      ]),
    ),
  ).toBeTruthy();
  for (const c of [
    { action: "scientist", value: "inventada" },
    { action: "answer", value: "9" },
    { action: "flip-two", value: "1,1" },
    { action: "move", value: "8:up" },
    { action: "search", value: "x".repeat(101) },
    { action: "delete" },
    { action: "page", value: "https://example.com" },
  ])
    expect(validAiCommand(c)).toBe(false);
  expect(
    validateAiResult(result(Array(17).fill({ action: "back" }))),
  ).toBeNull();
  expect(
    validateAiResult({ status: "ambiguous", commands: [{ action: "back" }] }),
  ).toBeNull();
  expect(
    validateAiResult({
      status: "ambiguous",
      commands: [],
      clarification: "Qual cientista?",
    }).commands,
  ).toEqual([]);
});
it("envia credencial somente no header e lê JSON estruturado", async () => {
  vi.stubEnv("GEMINI_API_KEY", "test-secret");
  const mocked = vi.fn(async (url: any, init: any) => {
    expect(url).not.toContain("test-secret");
    expect(init.headers["x-goog-api-key"]).toBe("test-secret");
    const b = JSON.parse(init.body);
    expect(b.generationConfig.responseMimeType).toBe("application/json");
    return new Response(
      JSON.stringify({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify(
                    result([{ action: "game", value: "memoria" }]),
                  ),
                },
              ],
            },
          },
        ],
        usageMetadata: { totalTokenCount: 10 },
      }),
    );
  });
  expect(
    (await interpretGemini("bota o jogo das cartas", {}, { fetchImpl: mocked }))
      .commands,
  ).toEqual([{ action: "game", value: "memoria" }]);
  expect(mocked).toHaveBeenCalledTimes(1);
});
it.each([403, 429, 500])("não repete chamada em HTTP %s", async (status) => {
  const mocked = vi.fn(async () => new Response("{}", { status }));
  await expect(interpretGemini("x", {}, { fetchImpl: mocked })).rejects.toThrow(
    "provider-" + status,
  );
  expect(mocked).toHaveBeenCalledTimes(1);
});
it.each(["not-json", JSON.stringify(result([{ action: "secret-key" }]))])(
  "rejeita saída malformada ou desconhecida",
  async (text) => {
    await expect(
      interpretGemini(
        "x",
        {},
        {
          fetchImpl: async () =>
            new Response(
              JSON.stringify({
                candidates: [{ content: { parts: [{ text }] } }],
              }),
            ),
        },
      ),
    ).rejects.toThrow("invalid-output");
  },
);
it("aborta uma chamada lenta sem repetição", async () => {
  const mocked = vi.fn(
    (_url: any, opts: any) =>
      new Promise((_resolve, reject) =>
        opts.signal.addEventListener("abort", () =>
          reject(new Error("aborted")),
        ),
      ),
  );
  await expect(
    interpretGemini("x", {}, { fetchImpl: mocked, timeoutMs: 10 }),
  ).rejects.toThrow("aborted");
  expect(mocked).toHaveBeenCalledTimes(1);
});

it("não aceita ações herdadas nem fala livre produzida pelo modelo", () => {
  expect(validAiCommand({ action: "toString" })).toBe(false);
  expect(validAiCommand({ action: "answer", value: 2 })).toBe(false);
  const output = validateAiResult({
    status: "unsupported",
    commands: [],
    clarification: "A resposta correta é dois",
  });
  expect(output).toEqual({
    status: "unsupported",
    commands: [],
    clarificationCode: "rephrase",
  });
});
