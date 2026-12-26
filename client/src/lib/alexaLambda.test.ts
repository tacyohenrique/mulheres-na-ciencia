import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import { EventEmitter } from "node:events";
const require = createRequire(import.meta.url);
const commands = require("../../../alexa/lambda/commands.js");
function harness(
  ai: any = { status: "ok", commands: [{ action: "game", value: "memoria" }] },
  bridgeStatus = 200,
  screen: any = {},
) {
  let handler: any;
  const writes: any[] = [];
  const calls: any[] = [];
  const state = { key: "queue", channel: "test", expires: Date.now() + 100000 };
  const aws = {
    S3: class {
      getObject({ Key }: any) {
        return {
          promise: async () => ({
            Body: Buffer.from(
              JSON.stringify(
                Key === "queue"
                  ? screen.queue || {
                      commands: [
                        {
                          id: "poison",
                          issuedAt: Date.now(),
                          action: "answer",
                          value: "9",
                        },
                      ],
                    }
                  : state,
              ),
            ),
          }),
        };
      }
      putObject({ Key, Body }: any) {
        writes.push({ Key, body: JSON.parse(Body) });
        return { promise: async () => ({}) };
      }
    },
  };
  const https = {
    request(_url: any, _opts: any, callback: any) {
      const req = new EventEmitter() as any;
      req.setTimeout = () => {};
      req.destroy = () => {};
      req.end = (body: string) => {
        const b = JSON.parse(body);
        calls.push(b);
        const response = new EventEmitter() as any;
        response.statusCode = b.action === "write" ? bridgeStatus : 200;
        callback(response);
        queueMicrotask(() => {
          response.emit(
            "data",
            JSON.stringify(
              b.action === "interpret"
                ? ai
                : b.action === "view"
                  ? {
                      updatedAt: screen.updatedAt ?? Date.now(),
                      view: screen.view || {
                        game: "helcy-galindo",
                        title: "Uma pergunta de aplicação qualquer",
                      },
                    }
                  : {},
            ),
          );
          response.emit("end");
        });
      };
      return req;
    },
  };
  const builder: any = {
    addRequestHandlers(h: any) {
      handler = h;
      return this;
    },
    addErrorHandlers() {
      return this;
    },
    lambda() {
      return handler;
    },
  };
  const mockRequire = (name: string) =>
    name === "ask-sdk-core"
      ? { SkillBuilders: { custom: () => builder } }
      : name === "aws-sdk"
        ? aws
        : name === "https"
          ? https
          : name === "./commands"
            ? commands
            : require(name);
  const exports: any = {};
  vm.runInNewContext(readFileSync("alexa/lambda/index.js", "utf8"), {
    require: mockRequire,
    exports,
    process: { env: { PRESENTATION_BRIDGE_SECRET: "test" } },
    Buffer,
    Date,
    console,
    setTimeout,
    clearTimeout,
  });
  async function invoke(name: string, slots: any = {}) {
    const result: any = {};
    const response: any = {
      speak(t: string) {
        result.speech = t;
        return this;
      },
      reprompt() {
        return this;
      },
      withSimpleCard() {
        return this;
      },
      getResponse() {
        return result;
      },
    };
    return exports.handler.handle({
      responseBuilder: response,
      requestEnvelope: {
        context: { System: { user: { userId: "test-user" } } },
        request: {
          type: "IntentRequest",
          requestId: "test-request",
          intent: { name, slots },
        },
      },
    });
  }
  return { invoke, writes, calls };
}
it("número inválido não contamina fila e entradas antigas inválidas são removidas", async () => {
  const h = harness();
  expect(
    (await h.invoke("AnswerIntent", { numero: { value: "9" } })).speech,
  ).toContain("números");
  expect(h.writes.length).toBe(0);
  await h.invoke("AnswerIntent", { numero: { value: "1" } });
  expect(h.writes.find((w) => w.Key === "queue").body.commands).toHaveLength(1);
  expect(h.calls[0].commands[0].value).toBe("1");
});
it("ajuda individual permanece contextual na etapa de aplicação", async () => {
  const h = harness();
  expect((await h.invoke("AMAZON.HelpIntent")).speech).toContain(
    "próxima etapa",
  );
});

it("comandos conhecidos não chamam IA; pedido novo usa a fila normal", async () => {
  const h = harness();
  await h.invoke("GameFreeIntent", { pedido: { value: "memória" } });
  expect(h.calls.some((c: any) => c.action === "interpret")).toBe(false);
  const h2 = harness();
  await h2.invoke("InterpretIntent", {
    pedido: { value: "quero brincar juntando retratos com feitos" },
  });
  expect(h2.calls.map((c: any) => c.action)).toEqual(["interpret", "write"]);
  expect(h2.writes[0].body.commands[0].value).toBe("memoria");
});
it.each([
  { status: "ambiguous", commands: [], clarification: "Qual cientista?" },
  { status: "unavailable", commands: [] },
  { status: "ok", commands: [{ action: "answer", value: "9" }] },
])("falha ou ambiguidade não grava comandos", async (ai) => {
  const h = harness(ai);
  await h.invoke("InterpretIntent", {
    pedido: { value: "quero brincar juntando retratos com feitos" },
  });
  expect(h.writes).toHaveLength(0);
  expect(h.calls.filter((c: any) => c.action === "write")).toHaveLength(0);
});
it("fallback orienta capturar o pedido sem inventar texto", async () => {
  const h = harness();
  expect((await h.invoke("AMAZON.FallbackIntent")).speech).toContain(
    "interpreta",
  );
  expect(h.calls).toHaveLength(0);
});

it("entrega recusada não entra no histórico de pedidos futuros", async () => {
  const h = harness(undefined, 500);
  await expect(
    h.invoke("AnswerIntent", { numero: { value: "1" } }),
  ).rejects.toThrow("Bridge unavailable");
  expect(h.writes).toHaveLength(0);
});
it("texto livre da IA nunca é falado", async () => {
  const h = harness({
    status: "unsupported",
    commands: [],
    clarification: "A resposta correta é dois",
  });
  const output = await h.invoke("InterpretIntent", {
    pedido: { value: "quero brincar juntando retratos com feitos" },
  });
  expect(output.speech).not.toContain("resposta correta");
});

it("lê confirmação somente quando corresponde ao último pedido", async () => {
  const h = harness(undefined, 200, {
    queue: { commands: [{ id: "request:0" }] },
    view: {
      lastExecution: {
        id: "request:0",
        status: "processed",
        message: "Jogo aberto: Memória.",
      },
    },
  });
  expect((await h.invoke("ExecutionStatusIntent")).speech).toContain(
    "confirmou: Jogo aberto",
  );
  expect(h.calls.map((c) => c.action)).toEqual(["view"]);
});
it.each([
  [
    { id: "antigo", status: "processed", message: "Jogo aberto." },
    "ainda não foi confirmado",
  ],
  [
    {
      id: "request:0",
      status: "blocked",
      message: "Essa ação não está disponível.",
    },
    "não concluiu",
  ],
])("recibo diferente ou bloqueado não vira sucesso", (receipt, expected) => {
  const h = harness(undefined, 200, {
    queue: { commands: [{ id: "request:0" }] },
    view: { lastExecution: receipt },
  });
  return h
    .invoke("ExecutionStatusIntent")
    .then((output) => expect(output.speech).toContain(expected));
});
it("tela antiga não confirma execução", async () => {
  const h = harness(undefined, 200, {
    queue: { commands: [{ id: "request:0" }] },
    updatedAt: Date.now() - 60000,
    view: {
      lastExecution: {
        id: "request:0",
        status: "processed",
        message: "Página aberta.",
      },
    },
  });
  expect((await h.invoke("ExecutionStatusIntent")).speech).toContain(
    "confirmação recente",
  );
});

it.each([
  ["PreviousScientistIntent", "previous-scientist"],
  ["OtherBiologistIntent", "other-biologist"],
  ["OtherGameIntent", "other-game"],
  ["SelectedGameIntent", "selected-game"],
])("%s envia referência sem disputar linha do tempo", async (intent, value) => {
  const h = harness();
  await h.invoke(intent);
  expect(h.calls.some((c: any) => c.action === "interpret")).toBe(false);
  expect(h.calls.find((c: any) => c.action === "write").commands[0]).toMatchObject({ action: "relative", value });
});
