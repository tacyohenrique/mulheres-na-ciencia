import { expect, it, vi } from "vitest";
import { TourEngine } from "./tourEngine";
import {
  presetTour,
  validateTour,
  stageActions,
  contextualHelp,
} from "../../../shared/tours.js";
import { scientists } from "@/data/scientists";
import { createRequire } from "node:module";
const { parseSequence, validAction } = createRequire(import.meta.url)(
  "../../../alexa/lambda/commands.js",
);
const slugs = scientists.map((s) => s.slug);
it.each([5, 8, 10])("valida duração e catálogo do percurso %s", (minutes) => {
  const plan = presetTour(minutes);
  expect(validateTour(plan, slugs)).toEqual(plan);
  expect(plan.stages.reduce((sum, s) => sum + s.seconds, 0)).toBe(minutes * 60);
  for (const stage of plan.stages)
    for (const action of stageActions(stage, minutes, slugs))
      expect(validAction(action)).toBe(true);
});
it("rejeita plano incompleto, desconhecido e excessivo", () => {
  const plan = presetTour();
  expect(validateTour({ ...plan, minutes: 4 }, slugs)).toBeNull();
  expect(validateTour({ ...plan, minutes: 9 }, slugs)).toBeNull();
  expect(
    validateTour(
      {
        ...plan,
        stages: [{ kind: "historia", seconds: 480, scientist: "inventada" }],
      },
      slugs,
    ),
  ).toBeNull();
  expect(validateTour({ ...plan, stages: [] }, slugs)).toBeNull();
});
it("aguarda participação, nunca responde e só avança com autorização", async () => {
  const execute = vi.fn(async () => true),
    engine = new TourEngine(slugs, execute, () => {});
  engine.start(
    {
      version: 1,
      minutes: 5,
      stages: [
        { kind: "jogos", seconds: 150, game: "identidade" },
        { kind: "encerramento", seconds: 150 },
      ],
    },
    crypto.randomUUID(),
  );
  await engine.tick();
  await engine.tick(75);
  expect(engine.state?.status).toBe("waiting");
  const calls = execute.mock.calls.length;
  await engine.tick(300);
  expect(execute).toHaveBeenCalledTimes(calls);
  expect(engine.state?.index).toBe(0);
  engine.control("resume");
  expect(engine.state?.index).toBe(1);
  expect(execute.mock.calls.map((c) => c[0]?.action)).not.toContain("answer");
});
it("F5 recupera pausado sem repetir ações; resume mantém posição", async () => {
  const first = new TourEngine(
    slugs,
    async () => true,
    () => {},
  );
  first.start(presetTour(), crypto.randomUUID());
  await first.tick();
  const execute = vi.fn(async () => true),
    restored = new TourEngine(slugs, execute, () => {});
  restored.restore(JSON.stringify(first.state));
  expect(restored.state?.status).toBe("paused");
  await restored.tick(100);
  expect(execute).not.toHaveBeenCalled();
  restored.control("resume");
  await restored.tick();
  expect(restored.state?.actionIndex).toBe(1);
});
it("cancelamento durante carregamento não conclui nem avança a ação", async () => {
  let finish!: (value: boolean) => void;
  const engine = new TourEngine(
    slugs,
    () => new Promise((resolve) => (finish = resolve)),
    () => {},
  );
  engine.start(presetTour(), crypto.randomUUID());
  const pending = engine.tick();
  engine.pause("Manual");
  finish(true);
  await pending;
  expect(engine.state?.status).toBe("paused");
  expect(engine.state?.actionIndex).toBe(0);
});
it("falha pausa; resumo preserva pesquisa, participação e fechamento", async () => {
  const engine = new TourEngine(
    slugs,
    async () => false,
    () => {},
  );
  engine.start(presetTour(), crypto.randomUUID());
  await engine.tick();
  expect(engine.state?.status).toBe("paused");
  const original = JSON.stringify(engine.state?.plan);
  engine.control("summarize");
  expect(JSON.stringify(engine.state?.plan)).toBe(original);
  engine.control("new");
  expect(engine.state).toBeNull();
});
it.each([
  "pausa o percurso",
  "continua o roteiro",
  "pula o percurso",
  "repete a apresentação",
  "encerra o roteiro",
  "resuma o percurso",
])("fala de controle: %s", (text) => {
  expect(parseSequence(text).commands?.[0]?.action).toBe("tour-control");
});
it.each([
  "mostra outra bióloga",
  "volta para a cientista anterior",
  "abre outro tipo de jogo",
])("referência natural: %s", (text) =>
  expect(parseSequence(text).commands?.[0]?.action).toBe("relative"),
);
it("ajuda preparada sem chamar IA ou incluir resposta escondida", () => {
  expect(contextualHelp({ page: "/universo" })).toHaveLength(3);
  expect(contextualHelp({ tour: { status: "waiting" } })).toContain(
    "Continua o percurso",
  );
});
it.each([5, 8, 10])(
  "ensaio completo %s minutos percorre todas etapas sem jogar pelo grupo",
  async (minutes) => {
    const seen: any[] = [];
    const engine = new TourEngine(
      slugs,
      async (c) => {
        seen.push(c);
        return true;
      },
      () => {},
    );
    engine.start(presetTour(minutes), crypto.randomUUID());
    for (let t = 0; t < minutes * 60 + 150; t++) {
      await engine.tick();
      if (engine.state?.status === "waiting") {
        const index = engine.state.index;
        for (let wait = 0; wait < 10; wait++) await engine.tick();
        expect(engine.state.index).toBe(index);
        engine.control("resume");
      }
      if (engine.state?.status === "ended") break;
    }
    expect(engine.state?.status).toBe("ended");
    expect(seen).toContainEqual({ action: "research", value: "helcy-galindo" });
    expect(seen.at(-1)).toEqual({ action: "page", value: "conquistas" });
    expect(
      seen.some((c) => ["answer", "flip", "check"].includes(c.action)),
    ).toBe(false);
  },
);
