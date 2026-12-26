const Alexa = require("ask-sdk-core");
const AWS = require("aws-sdk");
const crypto = require("crypto");
const https = require("https");
const { parseSequence, validAction } = require("./commands");
const bridgeSecret = process.env.PRESENTATION_BRIDGE_SECRET;
function bridge(body, budgetMs = 6500) {
  if (budgetMs < 100) return Promise.reject(new Error("Budget exhausted"));
  return new Promise((resolve, reject) => {
    const text = JSON.stringify(body);
    const req = https.request(
      site + "/api/presentation",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(text),
          Authorization: "Bearer " + bridgeSecret,
        },
      },
      (res) => {
        let data = "";
        res.on("data", (c) => {
          data += c;
          if (data.length > 16000) req.destroy(new Error("Response too large"));
        });
        res.on("end", () => {
          clearTimeout(timer);
          if (res.statusCode !== 200)
            return reject(new Error("Bridge unavailable"));
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      },
    );
    const timer = setTimeout(
      () => req.destroy(new Error("Bridge timeout")),
      Math.min(budgetMs, 6500),
    );
    req.on("close", () => clearTimeout(timer));
    req.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    req.setTimeout(Math.min(budgetMs, 6500), () =>
      req.destroy(new Error("Bridge timeout")),
    );
    req.end(text);
  });
}
const s3 = new AWS.S3({
  signatureVersion: "v4",
  region: process.env.S3_PERSISTENCE_REGION || process.env.AWS_REGION,
});
const Bucket = process.env.S3_PERSISTENCE_BUCKET;
const site = "https://mulheres-na-ciencia-rho.vercel.app";
function response(h, text) {
  return h.responseBuilder
    .speak(text)
    .reprompt("Qual cientista ou página você quer explorar?");
}
async function read(Key) {
  try {
    return JSON.parse(
      (await s3.getObject({ Bucket, Key }).promise()).Body.toString(),
    );
  } catch (e) {
    if (e.code === "NoSuchKey") return null;
    throw e;
  }
}
async function write(Key, body) {
  await s3
    .putObject({
      Bucket,
      Key,
      Body: JSON.stringify(body),
      ContentType: "application/json",
      CacheControl: "no-store",
    })
    .promise();
}
function profile(h) {
  const user = h.requestEnvelope.context.System.user.userId;
  return (
    "presentation-users/" +
    crypto.createHash("sha256").update(user).digest("hex") +
    ".json"
  );
}
async function sendMany(h, commands) {
  const alive = () => !h.deadline || Date.now() < h.deadline;
  if (!alive()) throw new Error("Budget exhausted");
  if (
    commands.some(
      (c) =>
        (["answer", "flip"].includes(c.action) &&
          !/^[1-8]$/.test(c.value || "")) ||
        (c.action === "flip-two" && !/^[1-8],[1-8]$/.test(c.value || "")) ||
        (c.action === "move" && !/^[1-7]:(up|down)$/.test(c.value || "")),
    )
  )
    return response(
      h,
      "Use os números que aparecem nas alternativas, cartas ou itens da tela.",
    ).getResponse();
  if (
    commands.some(
      (c) =>
        c.action === "timeline-year" &&
        (!/^\d{4}$/.test(c.value || "") ||
          Number(c.value) < 1800 ||
          Number(c.value) > 2100),
    )
  )
    return response(
      h,
      "Peça um ano entre mil e oitocentos e dois mil e cem. Vou mostrar o marco mais próximo.",
    ).getResponse();
  if (!commands.every(validAction))
    return response(
      h,
      "Esse comando não está disponível. Peça ajuda para ouvir exemplos.",
    ).getResponse();
  const state = await read(profile(h));
  if (!state || state.expires < Date.now())
    return response(
      h,
      "Primeiro diga conectar notebook e digite o código na página de apresentação.",
    ).getResponse();
  const stored = (await read(state.key)) || { commands: [] };
  stored.commands = Array.isArray(stored.commands)
    ? stored.commands.filter(
        (c) =>
          validAction(c) &&
          typeof c.id === "string" &&
          c.id.length <= 100 &&
          Number.isFinite(c.issuedAt),
      )
    : [];
  if (!alive()) throw new Error("Budget exhausted");
  const requestId = h.requestEnvelope.request.requestId;
  commands.forEach((command, index) => {
    const id = requestId + ":" + index;
    if (!stored.commands.some((c) => c.id === id))
      stored.commands.push({ id, issuedAt: Date.now(), ...command });
  });
  stored.commands = stored.commands.slice(-30);
  if (!alive()) throw new Error("Budget exhausted");
  await bridge(
    {
      action: "write",
      channel: state.channel,
      commands: stored.commands,
    },
    h.deadline ? h.deadline - Date.now() : 6500,
  );
  // Only confirmed deliveries enter the history transmitted by later requests.
  try {
    await write(state.key, stored);
  } catch {
    /* Delivery already confirmed. */
  }
  return response(
    h,
    commands.length === 1
      ? "Pedido enviado. Confira na tela."
      : "Enviei a sequência com " +
          commands.length +
          " ações. Confira na tela.",
  ).getResponse();
}
async function send(h, action, value) {
  return sendMany(h, [{ action, ...(value ? { value } : {}) }]);
}
function escapeSpeech(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
function codeResponse(h, state) {
  if (!state?.code || state.codeExpires < Date.now())
    return response(
      h,
      "O código expirou. Diga conectar notebook para gerar outro.",
    ).getResponse();
  return response(
    h,
    'Seu código é <say-as interpret-as="digits">' +
      state.code +
      "</say-as>. Digite esses oito números na página apresentação do site. Ele vale dez minutos.",
  )
    .withSimpleCard(
      "Código Ciência Delas",
      state.code.slice(0, 4) +
        " " +
        state.code.slice(4) +
        "\n\nAbra " +
        site +
        "/apresentacao\nCódigo válido por dez minutos. Apresentação conectada por oito horas.",
    )
    .getResponse();
}
const handler = {
  canHandle() {
    return true;
  },
  async handle(h) {
    const r = h.requestEnvelope.request;
    if (r.type === "SessionEndedRequest")
      return h.responseBuilder.getResponse();
    if (r.type === "LaunchRequest")
      return response(
        h,
        "Bem-vindo ao Ciência Delas. Para começar, diga conectar notebook. Depois você pode mostrar o universo, mostrar Helcy ou abrir a pesquisa.",
      ).getResponse();
    if (r.type !== "IntentRequest")
      return response(h, "Não reconheci esse pedido.").getResponse();
    const name = r.intent.name;
    if (name === "AMAZON.FallbackIntent")
      return response(
        h,
        "Não capturei o pedido. Diga interpreta e depois o que você quer fazer, ou use abre Helcy e joga memória.",
      ).getResponse();
    if (name === "AMAZON.HelpIntent" || name === "ContextHelpIntent") {
      const state = await read(profile(h));
      if (state && state.expires > Date.now()) {
        try {
          const context = await bridge({
            action: "view",
            channel: state.channel,
          });
          if (
            context.updatedAt > Date.now() - 30000 &&
            !context.view?.availableActions?.length &&
            context.view?.game
          )
            return response(
              h,
              "Diga ler pergunta, responde opção um ou próxima etapa.",
            ).getResponse();
          if (
            context.updatedAt > Date.now() - 30000 &&
            context.view?.availableActions?.length
          )
            return response(
              h,
              "Você pode dizer: " +
                context.view.availableActions.map(escapeSpeech).join(". Ou: ") +
                ".",
            ).getResponse();
        } catch {}
      }
      return response(
        h,
        "Diga conectar notebook. Depois mostre Helcy, abra a pesquisa ou monte um percurso de oito minutos.",
      ).getResponse();
    }
    if (name === "ConfirmTourIntent" || name === "AMAZON.YesIntent") {
      const state = await read(profile(h));
      if (!state?.proposalId)
        return response(
          h,
          "Monte um percurso e confira a prévia antes de confirmar.",
        ).getResponse();
      return send(h, "tour-control", "start:" + state.proposalId);
    }
    if (name === "NewPresentationIntent") return send(h, "tour-control", "new");
    if (name === "TourControlIntent")
      return send(
        h,
        "tour-control",
        r.intent.slots?.controle?.resolutions?.resolutionsPerAuthority?.[0]
          ?.values?.[0]?.value?.id || r.intent.slots?.controle?.value,
      );
    if (name === "AMAZON.StopIntent" || name === "AMAZON.CancelIntent")
      return h.responseBuilder.speak("Até a próxima descoberta.").getResponse();
    if (name === "ConnectIntent") {
      const key =
        "Media/presentation/" +
        crypto.randomBytes(32).toString("hex") +
        ".json";
      const connection = await bridge({
        action: "create",
        key: key.split("/").pop().replace(".json", ""),
      });
      await write(key, { commands: [] });
      await write(profile(h), { key, ...connection });
      return codeResponse(h, connection);
    }
    if (name === "RepeatCodeIntent")
      return codeResponse(h, await read(profile(h)));
    const freeActions = {
      SequenceIntent: "",
      ShowFreeIntent: "mostra ",
      OpenFreeIntent: "abre ",
      GameFreeIntent: "joga ",
      GoFreeIntent: "mostra ",
      SearchFreeIntent: "busca ",
      RotateFreeIntent: "gira ",
      FilterFreeIntent: "filtra ",
      InterpretIntent: "",
      TourIntent: "monta ",
    };
    if (Object.prototype.hasOwnProperty.call(freeActions, name)) {
      const text = freeActions[name] + (r.intent.slots?.pedido?.value || "");
      const result = parseSequence(text);
      const isTour = /\b(percurso|roteiro|apresenta[cç][aã]o)\b/i.test(text);
      const preset =
        result.commands?.length === 1 &&
        result.commands[0].action === "tour-preview" &&
        result.commands[0].value.startsWith("preset:");
      if (isTour && (preset || result.error)) {
        const state = await read(profile(h));
        if (!state || state.expires < Date.now())
          return response(h, "Conecte o notebook primeiro.").getResponse();
        let planned;
        try {
          planned = await bridge(
            preset
              ? {
                  action: "save-tour",
                  channel: state.channel,
                  preset: Number(result.commands[0].value.split(":")[1]),
                }
              : {
                  action: "plan-tour",
                  channel: state.channel,
                  text,
                  requestId: r.requestId,
                  budgetMs: Math.min(
                    4500,
                    (h.deadline || Date.now() + 6500) - Date.now() - 1500,
                  ),
                },
            Math.max(
              100,
              (h.deadline || Date.now() + 6500) - Date.now() - 1200,
            ),
          );
        } catch {
          return response(
            h,
            "Não consegui montar agora. Use o editor na página de apresentação ou peça percurso de oito minutos.",
          ).getResponse();
        }
        if (
          planned.status !== "ok" ||
          !/^[a-f0-9-]{36}$/.test(planned.proposalId || "")
        )
          return response(
            h,
            planned.status === "oversized"
              ? "Esse pedido não cabe no tempo. Você prefere ampliar o tempo, mostrar um panorama ou reduzir as etapas? Repita o roteiro com sua escolha."
              : "Diga a ordem, as cientistas, o jogo e o tempo do percurso, ou use o editor na tela.",
          ).getResponse();
        state.proposalId = planned.proposalId;
        await write(profile(h), state);
        await send(h, "tour-preview", planned.proposalId);
        return response(
          h,
          "Preparei a prévia de " +
            planned.plan.minutes +
            " minutos com " +
            planned.plan.stages.length +
            " etapas. Confira a tela e diga confirmar percurso para começar.",
        ).getResponse();
      }
      if (!result.error) return sendMany(h, result.commands);
      if (!text.trim() || text.length > 1000)
        return response(h, result.error).getResponse();
      const state = await read(profile(h));
      if (!state || state.expires < Date.now())
        return response(h, "Conecte o notebook primeiro.").getResponse();
      const remaining = (h.deadline || Date.now() + 6500) - Date.now() - 1500;
      if (remaining < 500)
        return response(
          h,
          "Tente um comando como abre Helcy ou joga memória.",
        ).getResponse();
      let interpreted;
      try {
        interpreted = await bridge(
          {
            action: "interpret",
            channel: state.channel,
            requestId: r.requestId,
            text,
            budgetMs: Math.min(remaining, 4500),
          },
          remaining,
        );
      } catch {
        return response(
          h,
          "Não consegui interpretar agora. Tente abre Helcy ou joga memória.",
        ).getResponse();
      }
      if (interpreted.status !== "ok")
        return response(
          h,
          {
            scientist: "Qual cientista você quer explorar?",
            game: "Qual jogo você quer abrir?",
            number: "Diga o número que aparece na tela.",
            rephrase: "Diga a cientista, o jogo ou o número da tela.",
            unsupported:
              "Esse pedido não está disponível. Tente abre Helcy ou joga memória.",
          }[interpreted.clarificationCode] ||
            "Não consegui interpretar agora. Tente abre Helcy ou joga memória.",
        ).getResponse();
      if (
        !Array.isArray(interpreted.commands) ||
        !interpreted.commands.length ||
        interpreted.commands.length > 16 ||
        !interpreted.commands.every(validAction)
      )
        return response(
          h,
          "Não entendi com segurança. Diga a cientista, jogo ou número da tela.",
        ).getResponse();
      return sendMany(h, interpreted.commands);
    }
    const numeric = { AnswerIntent: "answer", FlipIntent: "flip" };
    if (numeric[name])
      return send(h, numeric[name], r.intent.slots?.numero?.value);
    if (name === "FlipTwoIntent")
      return send(
        h,
        "flip-two",
        [r.intent.slots?.primeira?.value, r.intent.slots?.segunda?.value].join(
          ",",
        ),
      );
    if (name === "AnswerNameIntent") {
      const slug =
        r.intent.slots?.cientista?.resolutions?.resolutionsPerAuthority?.find(
          (a) => a.status.code === "ER_SUCCESS_MATCH",
        )?.values?.[0]?.value?.id;
      if (!slug)
        return response(
          h,
          "Tente o nome completo ou o número da alternativa.",
        ).getResponse();
      return send(h, "answer-name", slug);
    }
    if (name === "UniverseIntent") {
      const movement =
        r.intent.slots?.movimento?.resolutions?.resolutionsPerAuthority?.find(
          (a) => a.status.code === "ER_SUCCESS_MATCH",
        )?.values?.[0]?.value?.id;
      if (!movement)
        return response(
          h,
          "Diga esquerda, direita, aproximar ou afastar.",
        ).getResponse();
      return send(h, "universe", movement);
    }
    if (name === "YearIntent")
      return send(h, "timeline-year", r.intent.slots?.ano?.value);
    if (name === "MoveItemIntent") {
      const direction =
        r.intent.slots?.direcao?.resolutions?.resolutionsPerAuthority?.find(
          (a) => a.status.code === "ER_SUCCESS_MATCH",
        )?.values?.[0]?.value?.id;
      return send(h, "move", r.intent.slots?.numero?.value + ":" + direction);
    }
    if (
      name === "ResearchScientistIntent" ||
      name === "SecretScientistIntent" ||
      name === "ScientistGameIntent"
    ) {
      const slug =
        r.intent.slots?.cientista?.resolutions?.resolutionsPerAuthority?.find(
          (a) => a.status.code === "ER_SUCCESS_MATCH",
        )?.values?.[0]?.value?.id;
      if (!slug)
        return response(
          h,
          "Não encontrei essa cientista. Tente o nome completo.",
        ).getResponse();
      if (name === "ScientistGameIntent") return send(h, "game", slug);
      return sendMany(h, [
        { action: "research", value: slug },
        ...(name === "SecretScientistIntent"
          ? [{ action: "section", value: "segredo" }]
          : []),
      ]);
    }
    if (name === "ExecutionStatusIntent") {
      const state = await read(profile(h));
      if (!state || state.expires < Date.now())
        return response(h, "Conecte o notebook primeiro.").getResponse();
      const [current, queue] = await Promise.all([
        bridge(
          { action: "view", channel: state.channel },
          h.deadline - Date.now(),
        ),
        read(state.key),
      ]);
      const receipt = current.view?.lastExecution;
      const latest = queue?.commands?.at(-1);
      if (!latest)
        return response(
          h,
          "Ainda não há pedido enviado nesta conexão.",
        ).getResponse();
      if (!current.updatedAt || Date.now() - current.updatedAt > 30000)
        return response(
          h,
          "Não recebi uma confirmação recente. Confira se o site está conectado.",
        ).getResponse();
      if (!receipt || receipt.id !== latest.id)
        return response(
          h,
          "O último pedido ainda não foi confirmado pelo navegador. Confira a tela ou pergunte de novo em alguns segundos.",
        ).getResponse();
      return response(
        h,
        (receipt.status === "blocked"
          ? "O navegador não concluiu o pedido. "
          : "O navegador confirmou: ") + escapeSpeech(receipt.message),
      ).getResponse();
    }
    if (
      name === "ReadGameIntent" ||
      name === "ReadOptionsIntent" ||
      name === "ReadResultIntent"
    ) {
      const state = await read(profile(h));
      if (!state || state.expires < Date.now())
        return response(h, "Conecte o notebook primeiro.").getResponse();
      const current = await bridge({ action: "view", channel: state.channel });
      if (!current.view)
        return response(
          h,
          "Ainda não recebi a tela atual. Confira se o notebook está conectado e tente novamente.",
        ).getResponse();
      const v = current.view;
      const content =
        name === "ReadOptionsIntent"
          ? v.options.join(". ")
          : name === "ReadResultIntent"
            ? v.feedback
            : [v.question || v.title, v.clues].filter(Boolean).join(". ");
      return response(
        h,
        content
          ? escapeSpeech(content)
          : "Não há esse conteúdo para ler nesta etapa.",
      ).getResponse();
    }
    if (name === "PageIntent") {
      const slot = r.intent.slots.pagina;
      const resolved = slot?.resolutions?.resolutionsPerAuthority?.find(
        (a) => a.status.code === "ER_SUCCESS_MATCH",
      )?.values?.[0]?.value?.id;
      if (!resolved)
        return response(
          h,
          "Diga universo, início, cientistas, desafios, comunidade, conquistas ou linha do tempo.",
        ).getResponse();
      return send(h, "page", resolved);
    }
    if (name === "ScientistIntent") {
      const slot = r.intent.slots.cientista;
      const slug = slot?.resolutions?.resolutionsPerAuthority?.find(
        (a) => a.status.code === "ER_SUCCESS_MATCH",
      )?.values?.[0]?.value?.id;
      if (!slug)
        return response(
          h,
          "Não encontrei essa cientista. Tente dizer mostrar Helcy ou mostrar Marie Curie.",
        ).getResponse();
      return send(h, "scientist", slug);
    }
    const actions = {
      PreviousScientistIntent: ["relative", "previous-scientist"],
      OtherBiologistIntent: ["relative", "other-biologist"],
      OtherGameIntent: ["relative", "other-game"],
      SelectedGameIntent: ["relative", "selected-game"],
      TopIntent: ["scroll", "top"],
      BottomIntent: ["scroll", "bottom"],
      ClearFilterIntent: ["filter", "Todos"],
      HintIntent: ["hint"],
      NextGameIntent: ["next"],
      CheckGameIntent: ["check"],
      ReplayGameIntent: ["replay"],
      SecretIntent: ["section", "segredo"],
      ResearchIntent: ["research"],
      DownIntent: ["scroll", "next"],
      UpIntent: ["scroll", "previous"],
      BackIntent: ["back"],
      NextTimelineIntent: ["timeline", "next"],
      PreviousTimelineIntent: ["timeline", "previous"],
    };
    if (actions[name]) return send(h, ...actions[name]);
    return response(
      h,
      "Se precisar, diga interpreta e depois seu pedido. Você pode conectar notebook, mostrar o universo, mostrar uma cientista, abrir pesquisa, descer, subir, voltar ou avançar na linha do tempo.",
    ).getResponse();
  },
};
const handleRequest = handler.handle.bind(handler);
handler.handle = async function (h) {
  h.deadline = Date.now() + 6500;
  let timer;
  try {
    return await Promise.race([
      handleRequest(h),
      new Promise((resolve) => {
        timer = setTimeout(
          () =>
            resolve(
              response(
                h,
                "O pedido demorou. Tente abre Helcy ou joga memória.",
              ).getResponse(),
            ),
          6500,
        );
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
};
exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(handler)
  .addErrorHandlers({
    canHandle() {
      return true;
    },
    handle(h) {
      return response(
        h,
        "Não consegui enviar o comando agora. Tente novamente em instantes.",
      ).getResponse();
    },
  })
  .lambda();
