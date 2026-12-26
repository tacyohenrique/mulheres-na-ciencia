import { handleTour, planGemini } from "./_lib/tours.js";
import { handleInterpret } from "./_lib/interpret.js";
import { put, get } from "@vercel/blob";
import { createHmac, timingSafeEqual, randomInt } from "node:crypto";
const ttl = 8 * 60 * 60 * 1000;
function equal(a, b) {
  const left = Buffer.from(a ?? ""),
    right = Buffer.from(b ?? "");
  return (
    left.length === right.length &&
    left.length > 0 &&
    timingSafeEqual(left, right)
  );
}
function signature(key, expires) {
  return createHmac("sha256", process.env.PRESENTATION_BRIDGE_SECRET)
    .update(`${key}.${expires}`)
    .digest("hex");
}
function parse(channel) {
  const match = /^v1\.([a-f0-9]{64})\.(\d{13})\.([a-f0-9]{64})$/.exec(
    channel ?? "",
  );
  if (!match || !equal(match[3], signature(match[1], match[2]))) return null;
  return { key: match[1], expires: Number(match[2]) };
}
const pages = [
  "inicio",
  "universo",
  "cientistas",
  "desafios",
  "timeline",
  "helcy",
  "comunidade",
  "conquistas",
  "conteudos",
  "genero",
];
function valid(c) {
  if (
    !c ||
    typeof c.id !== "string" ||
    !c.id ||
    c.id.length > 100 ||
    !Number.isFinite(c.issuedAt)
  )
    return false;
  if (c.action === "tour-preview")
    return /^([a-f0-9-]{36}|preset:(5|8|10))$/.test(c.value || "");
  if (c.action === "tour-control")
    return /^(start:[a-f0-9-]{36}|pause|resume|next|previous|skip|end|repeat|summarize|new)$/.test(
      c.value || "",
    );
  if (c.action === "context-help") return !c.value;
  if (c.action === "relative")
    return [
      "previous-scientist",
      "other-biologist",
      "other-game",
      "selected-game",
    ].includes(c.value);
  if (c.action === "page") return pages.includes(c.value);
  if (c.action === "scientist")
    return typeof c.value === "string" && /^[a-z-]{3,60}$/.test(c.value);
  if (c.action === "universe")
    return [
      "left",
      "right",
      "up",
      "down",
      "zoom-in",
      "zoom-out",
      "reset",
      "legend",
      "close",
    ].includes(c.value);
  if (c.action === "search")
    return typeof c.value === "string" && c.value.length <= 100;
  if (c.action === "filter")
    return [
      "Todos",
      "Física",
      "Química",
      "Matemática",
      "Computação",
      "Biologia",
      "Astronomia",
      "Medicina",
    ].includes(c.value);
  if (c.action === "timeline-year")
    return (
      /^\d{4}$/.test(c.value ?? "") &&
      Number(c.value) >= 1800 &&
      Number(c.value) <= 2100
    );
  if (c.action === "scroll")
    return ["next", "previous", "top", "bottom"].includes(c.value);
  if (c.action === "answer-name")
    return typeof c.value === "string" && /^[a-z-]{3,60}$/.test(c.value);
  if (c.action === "game")
    return typeof c.value === "string" && /^[a-z-]{3,60}$/.test(c.value);
  if (c.action === "answer" || c.action === "flip")
    return /^[1-8]$/.test(c.value ?? "");
  if (c.action === "flip-two") return /^[1-8],[1-8]$/.test(c.value ?? "");
  if (c.action === "move") return /^[1-7]:(up|down)$/.test(c.value ?? "");
  if (c.action === "section")
    return [
      "biografia",
      "descoberta",
      "barreiras",
      "legado",
      "segredo",
      "fontes",
      "metodo",
      "formacao",
    ].includes(c.value);
  if (["hint", "next", "check", "replay"].includes(c.action)) return true;
  if (c.action === "research")
    return !c.value || /^[a-z-]{3,60}$/.test(c.value);
  if (c.action === "timeline") return ["next", "previous"].includes(c.value);
  return ["research", "back"].includes(c.action);
}
const blobOptions = {
  access: "private",
  addRandomSuffix: false,
  contentType: "application/json",
  cacheControlMaxAge: 60,
};
function privateKey(namespace, value) {
  return createHmac("sha256", process.env.PRESENTATION_BRIDGE_SECRET)
    .update(namespace + ":" + value)
    .digest("hex");
}
async function readBlob(path) {
  const stored = await get(path, { access: "private", useCache: false });
  if (!stored || stored.statusCode !== 200) return null;
  if (stored.blob.size > 16000) throw new Error("Invalid object");
  return {
    data: JSON.parse(await new Response(stored.stream).text()),
    etag: stored.blob.etag,
  };
}
async function admitPairAttempt(req) {
  const address = String(
    req.headers["x-vercel-forwarded-for"] ||
      req.headers["x-real-ip"] ||
      req.socket?.remoteAddress ||
      "unknown",
  )
    .split(",")[0]
    .trim();
  const path = `presentation-rate/${privateKey("ip", address)}.json`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const previous = await readBlob(path);
    const now = Date.now();
    const old = previous?.data;
    const next =
      old && old.until > now
        ? { count: old.count + 1, until: old.until }
        : { count: 1, until: now + 60000 };
    if (next.count > 5) return false;
    try {
      await put(path, JSON.stringify(next), {
        ...blobOptions,
        allowOverwrite: !!previous,
        ...(previous ? { ifMatch: previous.etag } : {}),
      });
      return true;
    } catch (e) {
      if (
        !["BlobPreconditionFailedError", "BlobAlreadyExistsError"].includes(
          e?.constructor?.name,
        )
      )
        throw e;
    }
  }
  return false;
}
async function createPairing(channel) {
  const expires = Date.now() + 10 * 60000;
  for (let attempt = 0; attempt < 4; attempt++) {
    const code = String(randomInt(10000000, 100000000));
    const path = `presentation-pair/${privateKey("code", code)}.json`;
    try {
      await put(path, JSON.stringify({ channel, expires }), {
        ...blobOptions,
        allowOverwrite: false,
      });
      return { code, codeExpires: expires };
    } catch (e) {
      if (e?.constructor?.name !== "BlobAlreadyExistsError") throw e;
    }
  }
  throw new Error("Pairing unavailable");
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST")
    return res.status(405).json({ error: "Método não permitido" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (body?.clock === true)
      return res.status(200).json({ serverTime: Date.now() });
    if (!process.env.PRESENTATION_BRIDGE_SECRET)
      return res.status(503).json({ error: "Apresentação indisponível" });
    if (["plan-tour", "save-tour", "get-tour"].includes(body?.action)) {
      const authorized = equal(
        req.headers.authorization,
        "Bearer " + process.env.PRESENTATION_BRIDGE_SECRET,
      );
      const dependencies = {
        readBlob,
        put,
        blobOptions,
        privateKey,
        parseChannel: parse,
        authorized,
        interpreter: planGemini,
      };
      const result = await handleTour(body, {
        ...dependencies,
        interpret: (input) => handleInterpret(input, dependencies),
      });
      return res.status(result.http).json(result.body);
    }
    if (body?.action === "interpret") {
      const result = await handleInterpret(body, {
        readBlob,
        put,
        blobOptions,
        privateKey,
        parseChannel: parse,
        authorized: equal(
          req.headers.authorization,
          "Bearer " + process.env.PRESENTATION_BRIDGE_SECRET,
        ),
      });
      return res.status(result.http).json(result.body);
    }
    if (body?.action === "redeem") {
      if (!(await admitPairAttempt(req))) {
        res.setHeader("Retry-After", "60");
        return res.status(429).json({
          error:
            "Muitas tentativas. Aguarde um minuto antes de tentar novamente.",
        });
      }
      const code = String(body.code ?? "").replace(/\s/g, "");
      if (!/^\d{8}$/.test(code))
        return res
          .status(400)
          .json({ error: "Digite os oito números que a Alexa informou." });
      const stored = await readBlob(
        `presentation-pair/${privateKey("code", code)}.json`,
      );
      if (!stored || stored.data.expires < Date.now())
        return res.status(410).json({
          error:
            "Código inválido ou expirado. Peça conectar notebook novamente.",
        });
      const state = parse(stored.data.channel);
      if (!state || state.expires < Date.now())
        return res.status(410).json({ error: "Apresentação expirada." });
      return res.status(200).json({
        channel: stored.data.channel,
        serverTime: Date.now(),
        expires: state.expires,
      });
    }
    if (body?.action === "create" || body?.action === "write") {
      if (
        !equal(
          req.headers.authorization,
          "Bearer " + process.env.PRESENTATION_BRIDGE_SECRET,
        )
      )
        return res.status(401).json({ error: "Acesso não autorizado" });
      let state,
        channel = body.channel;
      if (body.action === "create") {
        if (!/^[a-f0-9]{64}$/.test(body.key ?? ""))
          return res.status(400).json({ error: "Canal inválido" });
        const expires = Date.now() + ttl;
        channel = `v1.${body.key}.${expires}.${signature(body.key, expires)}`;
        state = { key: body.key, expires };
      } else state = parse(channel);
      if (!state || state.expires < Date.now())
        return res.status(410).json({ error: "Canal expirado" });
      const commands = body.action === "create" ? [] : body.commands;
      if (
        !Array.isArray(commands) ||
        commands.length > 30 ||
        commands.some((c) => !valid(c)) ||
        JSON.stringify(commands).length > 16000
      )
        return res.status(400).json({ error: "Comando inválido" });
      await put(
        `presentation/${state.key}.json`,
        JSON.stringify({ commands }),
        {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: "application/json",
          cacheControlMaxAge: 60,
        },
      );
      const pairing =
        body.action === "create" ? await createPairing(channel) : {};
      return res
        .status(200)
        .json({ channel, expires: state.expires, ...pairing });
    }
    const state = parse(body?.channel);
    if (!state) return res.status(400).json({ error: "Canal inválido" });
    if (state.expires < Date.now())
      return res.status(410).json({ error: "Canal expirado" });
    if (body.action === "report") {
      const view = body.view;
      const keys = ["game", "title", "question", "clues", "feedback"];
      if (
        !view ||
        keys.some(
          (k) => typeof view[k] !== "string" || view[k].length > 1000,
        ) ||
        !Array.isArray(view.options) ||
        view.options.length > 8 ||
        view.options.some((o) => typeof o !== "string" || o.length > 300)
      )
        return res.status(400).json({ error: "Estado inválido" });
      const safeView = Object.fromEntries(keys.map((k) => [k, view[k]]));
      safeView.options = view.options;
      if (
        Array.isArray(view.availableActions) &&
        view.availableActions.length <= 3 &&
        view.availableActions.every(
          (v) => typeof v === "string" && v.length <= 100,
        )
      )
        safeView.availableActions = view.availableActions;
      if (
        Array.isArray(view.scientistHistory) &&
        view.scientistHistory.length <= 16 &&
        view.scientistHistory.every((v) => /^[a-z-]{3,60}$/.test(v))
      )
        safeView.scientistHistory = view.scientistHistory;
      if (
        view.tour &&
        ["running", "paused", "waiting", "ended"].includes(view.tour.status) &&
        Number.isInteger(view.tour.index) &&
        view.tour.index >= 0 &&
        view.tour.index < 24 &&
        Number.isFinite(view.tour.elapsed) &&
        /^[a-f0-9-]{36}$/.test(view.tour.proposalId || "")
      )
        safeView.tour = {
          status: view.tour.status,
          index: view.tour.index,
          elapsed: view.tour.elapsed,
          proposalId: view.tour.proposalId,
        };
      if (
        typeof view.page === "string" &&
        /^\/(?:[a-z0-9-]+\/?)*$/.test(view.page) &&
        view.page.length <= 100
      )
        safeView.page = view.page;
      if (
        typeof view.selectedScientist === "string" &&
        /^[a-z-]{3,60}$/.test(view.selectedScientist)
      )
        safeView.selectedScientist = view.selectedScientist;
      if (view.lastExecution !== undefined) {
        const receipt = view.lastExecution;
        if (
          !receipt ||
          typeof receipt.id !== "string" ||
          !receipt.id ||
          receipt.id.length > 100 ||
          !["processed", "blocked"].includes(receipt.status) ||
          typeof receipt.message !== "string" ||
          !receipt.message.trim() ||
          receipt.message.length > 300 ||
          !Number.isFinite(receipt.completedAt) ||
          receipt.completedAt < 0 ||
          receipt.completedAt > Date.now() + 30000
        )
          return res.status(400).json({ error: "Confirmação inválida" });
        safeView.lastExecution = {
          id: receipt.id,
          status: receipt.status,
          message: receipt.message,
          completedAt: receipt.completedAt,
        };
      }
      await put(
        `presentation-view/${state.key}.json`,
        JSON.stringify({ view: safeView, updatedAt: Date.now() }),
        { ...blobOptions, allowOverwrite: true },
      );
      return res.status(200).json({ ok: true });
    }
    if (body.action === "view") {
      const stored = await readBlob(`presentation-view/${state.key}.json`);
      return res.status(200).json(stored?.data ?? { view: null });
    }
    const stored = await get(`presentation/${state.key}.json`, {
      access: "private",
      useCache: false,
    });
    if (!stored || stored.statusCode !== 200)
      return res.status(410).json({ error: "Canal inexistente" });
    if (stored.blob.size > 16000)
      return res.status(502).json({ error: "Objeto inválido" });
    const data = JSON.parse(await new Response(stored.stream).text());
    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ error: "Conexão indisponível" });
  }
}
