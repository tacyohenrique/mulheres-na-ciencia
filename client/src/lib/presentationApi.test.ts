import { afterEach, beforeEach, expect, it, vi } from "vitest";
const blobs = vi.hoisted(
  () => new Map<string, { text: string; etag: string }>(),
);
vi.mock("@vercel/blob", () => ({
  get: vi.fn(async (path: string) => {
    const v = blobs.get(path);
    return v
      ? {
          statusCode: 200,
          blob: { size: v.text.length, etag: v.etag },
          stream: new Response(v.text).body,
        }
      : null;
  }),
  put: vi.fn(async (path: string, text: string, opts: any) => {
    const old = blobs.get(path);
    if (old && !opts.allowOverwrite) {
      const e = new Error();
      Object.defineProperty(e, "constructor", {
        value: { name: "BlobAlreadyExistsError" },
      });
      throw e;
    }
    if (opts.ifMatch && old?.etag !== opts.ifMatch) {
      const e = new Error();
      Object.defineProperty(e, "constructor", {
        value: { name: "BlobPreconditionFailedError" },
      });
      throw e;
    }
    blobs.set(path, { text, etag: Math.random().toString() });
    return { pathname: path };
  }),
}));
import handler from "../../../api/presentation.js";
beforeEach(() => {
  blobs.clear();
  vi.stubEnv("PRESENTATION_BRIDGE_SECRET", "test-only-private-secret");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
async function request(body: any, authorized = false) {
  let status = 200,
    result: any;
  const headers: Record<string, string> = {};
  const res = {
    setHeader: (k: string, v: string) => {
      headers[k] = v;
    },
    status: (s: number) => {
      status = s;
      return res;
    },
    json: (v: any) => {
      result = v;
      return res;
    },
  };
  await handler(
    {
      method: "POST",
      body,
      headers: {
        "x-vercel-forwarded-for": "192.0.2.1",
        ...(authorized
          ? { authorization: "Bearer test-only-private-secret" }
          : {}),
      },
    },
    res,
  );
  return { status, result, headers };
}
it("cria código de oito dígitos e troca por canal assinado", async () => {
  const created = await request(
    { action: "create", key: "a".repeat(64) },
    true,
  );
  expect(created.status).toBe(200);
  expect(created.result.code).toMatch(/^\d{8}$/);
  const redeemed = await request({
    action: "redeem",
    code: created.result.code.slice(0, 4) + " " + created.result.code.slice(4),
  });
  expect(redeemed.status).toBe(200);
  expect(redeemed.result.channel).toBe(created.result.channel);
  expect([...blobs.keys()].some((k) => k.includes(created.result.code))).toBe(
    false,
  );
});
it("bloqueia escrita sem segredo e códigos expirados", async () => {
  expect(
    (await request({ action: "create", key: "a".repeat(64) })).status,
  ).toBe(401);
  const created = await request(
    { action: "create", key: "a".repeat(64) },
    true,
  );
  const path = [...blobs.keys()].find((k) =>
    k.startsWith("presentation-pair/"),
  )!;
  const stored = blobs.get(path)!;
  const v = JSON.parse(stored.text);
  v.expires = Date.now() - 1;
  stored.text = JSON.stringify(v);
  expect(
    (await request({ action: "redeem", code: created.result.code })).status,
  ).toBe(410);
});
it("limita tentativas do código e não registra IP em texto", async () => {
  for (let n = 0; n < 5; n++)
    expect((await request({ action: "redeem", code: "12345678" })).status).toBe(
      410,
    );
  expect((await request({ action: "redeem", code: "12345678" })).status).toBe(
    429,
  );
  expect([...blobs.keys()].some((k) => k.includes("192.0.2.1"))).toBe(false);
});
it("valida comandos e estado de leitura sem permitir alterar a fila", async () => {
  const created = await request(
    { action: "create", key: "a".repeat(64) },
    true,
  );
  const channel = created.result.channel;
  expect(
    (
      await request(
        {
          action: "write",
          channel,
          commands: [
            { id: "1", issuedAt: Date.now(), action: "flip", value: "9" },
          ],
        },
        true,
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await request({
        action: "report",
        channel,
        view: {
          game: "memoria",
          title: "Memória",
          question: "Encontre pares",
          clues: "",
          options: ["Virar carta 1"],
          feedback: "",
        },
      })
    ).status,
  ).toBe(200);
  expect(
    (await request({ action: "view", channel })).result.view.options,
  ).toEqual(["Virar carta 1"]);
  expect((await request({ channel })).result.commands).toEqual([]);
  expect(
    (
      await request({
        action: "report",
        channel,
        view: { title: "x".repeat(1001) },
      })
    ).status,
  ).toBe(400);
});

function mockGemini() {
  vi.stubEnv("PRESENTATION_AI_ENABLED", "true");
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  const f = vi.fn(
    async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      status: "ok",
                      commands: [{ action: "game", value: "memoria" }],
                      clarification: "",
                    }),
                  },
                ],
              },
            },
          ],
        }),
      ),
  );
  vi.stubGlobal("fetch", f);
  return f;
}
it("interpretação exige autorização e canal, desligada não chama provedor", async () => {
  const f = mockGemini();
  const c = (await request({ action: "create", key: "a".repeat(64) }, true))
    .result.channel;
  const b = {
    action: "interpret",
    channel: c,
    requestId: "test:1",
    text: "bota cartas",
  };
  expect((await request(b)).status).toBe(401);
  expect((await request({ ...b, channel: "bad" }, true)).status).toBe(410);
  expect((await request({ ...b, text: "x".repeat(1001) }, true)).status).toBe(
    400,
  );
  vi.stubEnv("PRESENTATION_AI_ENABLED", "false");
  expect((await request(b, true)).result.status).toBe("unavailable");
  expect(f).not.toHaveBeenCalled();
});
it("deduplica pedidos, preserva fila e envia contexto visível sem credencial", async () => {
  const f = mockGemini();
  const c = (await request({ action: "create", key: "a".repeat(64) }, true))
    .result.channel;
  await request({
    action: "report",
    channel: c,
    view: {
      game: "",
      title: "Helcy",
      question: "",
      clues: "",
      options: [],
      feedback: "",
      page: "/cientistas/helcy-galindo",
      selectedScientist: "helcy-galindo",
      hiddenAnswer: "secret",
    },
  });
  const b = {
    action: "interpret",
    channel: c,
    requestId: "test:1",
    text: "bota cartas",
  };
  expect((await request(b, true)).result.status).toBe("ok");
  expect((await request(b, true)).result.status).toBe("ok");
  expect(f).toHaveBeenCalledTimes(1);
  expect((await request({ channel: c })).result.commands).toEqual([]);
  const prompt = JSON.parse(f.mock.calls[0][1].body);
  expect(JSON.stringify(prompt)).toContain("selectedScientist");
  expect(JSON.stringify(prompt)).not.toContain("hiddenAnswer");
  expect(JSON.stringify(prompt)).not.toContain(c);
});
it("limita IA global a12/minuto e450/dia", async () => {
  const f = mockGemini();
  const c = (await request({ action: "create", key: "a".repeat(64) }, true))
    .result.channel;
  for (let i = 0; i < 13; i++)
    await request(
      {
        action: "interpret",
        channel: c,
        requestId: "test:" + i,
        text: "bota cartas",
      },
      true,
    );
  expect(f).toHaveBeenCalledTimes(12);
  const p = "presentation-ai-quota/global.json",
    old = blobs.get(p)!,
    data = JSON.parse(old.text);
  data.daily = 450;
  data.minute -= 1;
  old.text = JSON.stringify(data);
  expect(
    (
      await request(
        {
          action: "interpret",
          channel: c,
          requestId: "test:next",
          text: "bota cartas",
        },
        true,
      )
    ).result.status,
  ).toBe("unavailable");
  expect(f).toHaveBeenCalledTimes(12);
});

it("valida recibo de execução e remove campos extras", async () => {
  const created = await request(
    { action: "create", key: "a".repeat(64) },
    true,
  );
  const channel = created.result.channel;
  const view = {
    game: "memoria",
    title: "Memória",
    question: "",
    clues: "",
    feedback: "",
    options: [],
    lastExecution: {
      id: "req:0",
      status: "blocked",
      message: "Controle bloqueado.",
      completedAt: Date.now(),
      hiddenAnswer: "não transmitir",
    },
  };
  expect((await request({ action: "report", channel, view })).status).toBe(200);
  const reported = (await request({ action: "view", channel })).result.view
    .lastExecution;
  expect(reported.hiddenAnswer).toBeUndefined();
  expect(reported.status).toBe("blocked");
  expect(
    (
      await request({
        action: "report",
        channel,
        view: {
          ...view,
          lastExecution: { ...view.lastExecution, status: "inventado" },
        },
      })
    ).status,
  ).toBe(400);
  expect(
    (
      await request({
        action: "report",
        channel,
        view: {
          ...view,
          lastExecution: {
            ...view.lastExecution,
            completedAt: Date.now() + 60000,
          },
        },
      })
    ).status,
  ).toBe(400);
});
