import { createHash } from "node:crypto";
import { interpretGemini } from "./gemini.js";

const dayKey = (now) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
export async function handleInterpret(
  body,
  {
    readBlob,
    put,
    blobOptions,
    privateKey,
    parseChannel,
    authorized,
    interpreter = interpretGemini,
  },
) {
  if (!authorized)
    return { http: 401, body: { error: "Acesso não autorizado" } };
  const channel = parseChannel(body.channel);
  if (!channel || channel.expires < Date.now())
    return { http: 410, body: { error: "Canal inválido ou expirado" } };
  if (
    typeof body.text !== "string" ||
    !body.text.trim() ||
    body.text.length > 1000 ||
    typeof body.requestId !== "string" ||
    !/^[\w.:-]{1,100}$/.test(body.requestId)
  )
    return { http: 400, body: { error: "Pedido inválido" } };
  const unavailable = {
    status: "unavailable",
    commands: [],
    clarification:
      "Não consegui interpretar agora. Tente um comando como abre Helcy ou joga memória.",
  };
  if (
    process.env.PRESENTATION_AI_ENABLED !== "true" ||
    !process.env.GEMINI_API_KEY
  )
    return { http: 200, body: unavailable };
  const deadline = Date.now() + Math.min(Number(body.budgetMs) || 4500, 4500);
  const path = `presentation-ai-request/${privateKey("ai-request", channel.key + ":" + body.requestId)}.json`;
  const previous = await readBlob(path);
  if (previous) return { http: 200, body: previous.data.result || unavailable };
  try {
    await put(path, JSON.stringify({ pending: true }), {
      ...blobOptions,
      allowOverwrite: false,
    });
  } catch {
    // A duplicate cannot start another model call, including concurrent requests.
    return {
      http: 200,
      body: (await readBlob(path))?.data?.result || unavailable,
    };
  }
  let result = unavailable;
  const quotaPath = "presentation-ai-quota/global.json";
  let admitted = false;
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const old = await readBlob(quotaPath),
        now = Date.now(),
        day = dayKey(now),
        minute = Math.floor(now / 60000);
      const daily = old?.data.day === day ? old.data.daily : 0;
      const perMinute = old?.data.minute === minute ? old.data.perMinute : 0;
      if (daily >= 450 || perMinute >= 12) break;
      try {
        await put(
          quotaPath,
          JSON.stringify({
            day,
            daily: daily + 1,
            minute,
            perMinute: perMinute + 1,
          }),
          {
            ...blobOptions,
            allowOverwrite: !!old,
            ...(old ? { ifMatch: old.etag } : {}),
          },
        );
        admitted = true;
        break;
      } catch (e) {
        if (e?.constructor?.name === "BlobPreconditionFailedError") continue;
        if (!old && (await readBlob(quotaPath))) continue;
        throw e;
      }
    }
    if (!admitted)
      result = {
        status: "unavailable",
        commands: [],
        clarification:
          "A IA atingiu o limite de uso. Os comandos como abre Helcy e joga memória continuam disponíveis.",
      };
    else {
      const stored = await readBlob(`presentation-view/${channel.key}.json`);
      const remaining = deadline - Date.now();
      if (remaining >= 500) {
        const { lastExecution: _receipt, ...context } =
          stored?.data?.view || {};
        const interpreted = await interpreter(body.text, context, {
          timeoutMs: Math.min(remaining, 3000),
        });
        const { metrics, ...safeResult } = interpreted;
        result = safeResult;
        console.info(
          JSON.stringify({
            event: "presentation-ai",
            requestId: createHash("sha256")
              .update(body.requestId)
              .digest("hex")
              .slice(0, 16),
            ...metrics,
            result: result.status,
          }),
        );
      }
    }
  } catch (e) {
    console.info(
      JSON.stringify({
        event: "presentation-ai",
        requestId: createHash("sha256")
          .update(body.requestId)
          .digest("hex")
          .slice(0, 16),
        result: "unavailable",
        reason: /^provider-\d+$|^invalid-output$|^invalid-model$/.test(
          e?.message || "",
        )
          ? e.message
          : "timeout-or-storage",
      }),
    );
  }
  await put(path, JSON.stringify({ result }), {
    ...blobOptions,
    allowOverwrite: true,
  });
  return { http: 200, body: result };
}
