const scientistValues = require("./scientists.json");
function normalize(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
const aliases = scientistValues
  .flatMap((s) =>
    [s.name.value, ...(s.name.synonyms || []), s.name.value.split(" ")[0]].map(
      (n) => [normalize(n), s.id],
    ),
  )
  .sort((a, b) => b[0].length - a[0].length);
const pages = {
  "linha do tempo": "timeline",
  acervo: "cientistas",
  cientistas: "cientistas",
  conquistas: "conquistas",
  universo: "universo",
  cosmos: "universo",
  constelacao: "universo",
  estrelas: "universo",
  catalogo: "cientistas",
  premios: "conquistas",
  medalhas: "conquistas",
  inicio: "inicio",
  "pagina inicial": "inicio",
  comunidade: "comunidade",
  desafios: "desafios",
  jogos: "desafios",
  conteudos: "conteudos",
  recursos: "conteudos",
  "genero e ciencia": "genero",
  "genero ciencia": "genero",
};
const games = {
  memoria: "memoria",
  "jogo das cartas": "memoria",
  "jogo de cartas": "memoria",
  "jogo dos pares": "memoria",
  "achar os pares": "memoria",
  "quem e essa cientista": "identidade",
  "adivinhar a cientista": "identidade",
  "ordenar as descobertas": "cronologia",
  "ordenar descobertas": "cronologia",
  "ordem das descobertas": "cronologia",
  "jogo das esponjas": "taxonomia",
  "quem e a cientista": "identidade",
  identidade: "identidade",
  "quem sou eu": "identidade",
  "antes ou depois": "cronologia",
  cronologia: "cronologia",
  taxonomia: "taxonomia",
  taxonomista: "taxonomia",
  "missao taxonomista": "taxonomia",
};
const numbers = {
  um: "1",
  uma: "1",
  primeira: "1",
  primeiro: "1",
  dois: "2",
  duas: "2",
  segunda: "2",
  segundo: "2",
  tres: "3",
  terceira: "3",
  terceiro: "3",
  quatro: "4",
  quarta: "4",
  quarto: "4",
  cinco: "5",
  quinta: "5",
  quinto: "5",
  seis: "6",
  sexta: "6",
  sexto: "6",
  sete: "7",
  setima: "7",
  oito: "8",
  oitava: "8",
};
function numberList(text) {
  return text
    .split(" ")
    .map((x) => numbers[x] || (/^[1-8]$/.test(x) ? x : null))
    .filter(Boolean);
}
const descriptions = [
  [
    /\b(professora|biologa|mulher|cientista)\b.*\besponja(s)?\b/,
    "helcy-galindo",
  ],
  [/\b(foto 51|fotografia 51)\b/, "rosalind-franklin"],
  [/\b(primeira programadora)\b/, "ada-lovelace"],
];
function scientist(text) {
  const explicit = aliases.find(([name]) =>
    ` ${text} `.includes(` ${name} `),
  )?.[1];
  return explicit || descriptions.find(([pattern]) => pattern.test(text))?.[1];
}
function parsePart(raw) {
  const text = normalize(raw)
    .replace(
      /\b(ai|bixo|bicho|mano|macho|oxe|oxente|visse|irmão|irmao|merda|porra|por favor|por gentileza)\b/g,
      "",
    )
    .replace(/\s+/g, " ")
    .trim();
  if (
    /^(explica|explique|ensina|ensine|me diz|me diga|ignora|ignore|apaga|apague|exclui|delete)\b/.test(
      text,
    )
  )
    return null;
  if (/o que (?:eu )?posso fazer|ajuda (?:aqui|nessa tela)/.test(text))
    return [{ action: "context-help" }];
  if (
    /(?:volta|abre|mostra).*(?:cientista anterior|mulher anterior)/.test(text)
  )
    return [{ action: "relative", value: "previous-scientist" }];
  if (/outra biologa/.test(text))
    return [{ action: "relative", value: "other-biologist" }];
  if (
    /(?:jogo|desafio|atividade) (?:dela|dessa cientista|da cientista atual)/.test(
      text,
    )
  )
    return [{ action: "relative", value: "selected-game" }];
  if (/outro (?:tipo de )?jogo/.test(text))
    return [{ action: "relative", value: "other-game" }];
  if (/(?:percurso|roteiro|apresentacao)/.test(text)) {
    const controls = {
      pausa: "pause",
      pausar: "pause",
      continua: "resume",
      continuar: "resume",
      proxima: "next",
      avanca: "next",
      anterior: "previous",
      pula: "skip",
      pular: "skip",
      encerra: "end",
      encerrar: "end",
      repete: "repeat",
      repetir: "repeat",
      resumir: "summarize",
      resume: "summarize",
      resuma: "summarize",
    };
    if (/outra apresentacao|novo grupo/.test(text))
      return [{ action: "tour-control", value: "new" }];
    const control = Object.entries(controls).find(([word]) =>
      new RegExp("\\b" + word + "\\b").test(text),
    );
    if (control) return [{ action: "tour-control", value: control[1] }];
    const n = /\b(5|8|10|cinco|oito|dez)\b/.exec(text)?.[1];
    if (n && !/(?:depois|comecando|iniciando|passando)/.test(text))
      return [
        {
          action: "tour-preview",
          value: "preset:" + ({ cinco: 5, oito: 8, dez: 10 }[n] || n),
        },
      ];
    return null;
  }
  const slug = scientist(text);
  const gameAlias = Object.keys(games)
    .sort((a, b) => b.length - a.length)
    .find((k) => text.includes(k));
  if (
    gameAlias &&
    /\b(joga|jogar|jogo|atividade|desafio|bota|coloca|abre|abrir|quero|inicia|comeca|põe|poe)\b/.test(
      text,
    )
  )
    return [{ action: "game", value: games[gameAlias] }];
  if (/\b(busca|buscar|procura|procurar|pesquisa por)\b/.test(text))
    return [
      {
        action: "search",
        value: text
          .replace(
            /^.*?\b(busca|buscar|procura|procurar|pesquisa por)\b\s*/,
            "",
          )
          .slice(0, 100),
      },
    ];
  const fields = {
    fisica: "Física",
    quimica: "Química",
    matematica: "Matemática",
    computacao: "Computação",
    biologia: "Biologia",
    astronomia: "Astronomia",
    medicina: "Medicina",
  };
  if (/limpa.*(filtro|busca)|todas as cientistas|todos os filtros/.test(text))
    return [{ action: "filter", value: "Todos" }];
  if (/filtra|filtrar|so as|somente as/.test(text)) {
    const field = Object.keys(fields).find((f) => text.includes(f));
    if (field) return [{ action: "filter", value: fields[field] }];
  }
  if (
    /gira|girar|rotaciona|rodar|roda|zoom|aproxima|afasta|legenda|centraliza|fecha a estrela/.test(
      text,
    )
  ) {
    const value = /legenda/.test(text)
      ? "legend"
      : /centraliza|reset/.test(text)
        ? "reset"
        : /fecha/.test(text)
          ? "close"
          : /afasta|zoom menos/.test(text)
            ? "zoom-out"
            : /aproxima|zoom mais/.test(text)
              ? "zoom-in"
              : /esquerda/.test(text)
                ? "left"
                : /cima/.test(text)
                  ? "up"
                  : /baixo/.test(text)
                    ? "down"
                    : "right";
    return [{ action: "universe", value }];
  }
  const year = text.match(/\b(18\d{2}|19\d{2}|20\d{2}|2100)\b/);
  if (year && /ano|tempo/.test(text))
    return [{ action: "timeline-year", value: year[1] }];
  if (/topo|comeco da pagina/.test(text))
    return [{ action: "scroll", value: "top" }];
  if (/fim da pagina|final da pagina|rodape/.test(text))
    return [{ action: "scroll", value: "bottom" }];

  const n = numberList(text);
  if (
    /\b(responder|responde|resposta|acho que e|escolho|escolhe|minha escolha e)\b/.test(
      text,
    ) &&
    slug
  )
    return [{ action: "answer-name", value: slug }];
  if (
    /\b(carta|cartas)\b/.test(text) &&
    /\b(virar|vira|vire|abrir|abre|abre as|mostrar|mostra|destampa|revela|virei)\b/.test(
      text,
    )
  ) {
    if (n.length === 2) return [{ action: "flip-two", value: n.join(",") }];
    if (n.length === 1) return [{ action: "flip", value: n[0] }];
    return null;
  }
  if (
    /\b(mover|move|mova|arrasta|arrastar|coloca|bota)\b/.test(text) &&
    /\b(item|marco)\b/.test(text)
  )
    return n.length === 1
      ? [
          {
            action: "move",
            value: n[0] + ":" + (/cima|subir/.test(text) ? "up" : "down"),
          },
        ]
      : null;
  if (
    /\b(responder|responde|resposta|alternativa|opcao|selecionar|seleciona|evidencia|evidencias|escolho|escolhe|minha escolha)\b/.test(
      text,
    ) &&
    n.length
  )
    return n.map((value) => ({ action: "answer", value }));
  if (/\b(pista|pistas|dica|dicas)\b/.test(text)) return [{ action: "hint" }];
  if (
    /\b(reiniciar|reinicia|recomecar|recomeca|jogar novamente|joga de novo|comeca de novo|outra partida|outro dossie|nova partida)\b/.test(
      text,
    )
  )
    return [{ action: "replay" }];
  if (/\b(conferir|confere|verificar|verifica|concluir dossie)\b/.test(text))
    return [{ action: "check" }];
  if (
    /\b(registrar par|registra par|confirma par|outro par|proxima etapa|avanca etapa|passa etapa|proxima rodada|proxima cientista|concluir investigacao|concluir atividade)\b/.test(
      text,
    )
  )
    return [{ action: "next" }];
  if (/\b(jogar|joga|jogo|desafio|atividade)\b/.test(text)) {
    const game = Object.keys(games)
      .sort((a, b) => b.length - a.length)
      .find((k) => text.includes(k));
    if (game) return [{ action: "game", value: games[game] }];
    if (slug) return [{ action: "game", value: slug }];
  }
  const sections = {
    segredo: "segredo",
    curiosidade: "segredo",
    biografia: "biografia",
    descoberta: "descoberta",
    barreiras: "barreiras",
    legado: "legado",
    fontes: "fontes",
    metodo: "metodo",
    formacao: "formacao",
  };
  const section = Object.keys(sections).find((k) =>
    new RegExp("\\b" + k + "\\b").test(text),
  );
  if (
    section &&
    !slug &&
    /\b(da|de|do)\b/.test(text) &&
    !/\b(dela|dessa|desta|essa|esta|cientista atual)\b/.test(text)
  )
    return null;
  if (section)
    return [
      ...(slug ? [{ action: "research", value: slug }] : []),
      { action: "section", value: sections[section] },
    ];
  if (/\b(pesquisa|perfil|pagina dela|pagina dessa cientista)\b/.test(text)) {
    // Descriptions we do not recognize must be interpreted, never silently use an old selection.
    if (
      !slug &&
      !/^(?:(?:abre|abrir|mostra|mostrar|explora|explorar|bota|coloca|me mostra|quero ver)\s+)?(?:a |o )?(?:pesquisa|perfil|pagina)(?: (?:dela|dessa cientista|desta cientista|da cientista atual))?$/.test(
        text,
      )
    )
      return null;
    return [{ action: "research", ...(slug ? { value: slug } : {}) }];
  }
  if (
    /\b(anos|linha do tempo|acontecimento)\b/.test(text) &&
    /\b(passa|passar|avanca|avancar|proximo|arrasta|lado|volta|anterior)\b/.test(
      text,
    )
  )
    return [
      {
        action: "timeline",
        value: /volta|anterior|esquerda/.test(text) ? "previous" : "next",
      },
    ];
  if (/\b(desce|descer|baixo)\b/.test(text))
    return [{ action: "scroll", value: "next" }];
  if (/\b(sobe|subir|cima)\b/.test(text))
    return [{ action: "scroll", value: "previous" }];
  if (/\b(voltar|volta|pagina anterior)\b/.test(text))
    return [{ action: "back" }];
  const page = Object.keys(pages)
    .sort((a, b) => b.length - a.length)
    .find((k) => text.includes(k));
  if (page) return [{ action: "page", value: pages[page] }];
  if (slug)
    return [
      {
        action:
          /\b(abrir|abre|abrir a|pagina|me leva|me leve|leva pra|ir para|vai pra|quero conhecer)\b/.test(
            text,
          )
            ? "research"
            : "scientist",
        value: slug,
      },
    ];
  return null;
}
function parseSequence(text) {
  // Preserve conjunctions inside names (gênero e ciência) and pairs of card numbers.
  const normalized = normalize(text);
  // Keep scientific names and paired numbers intact; every other clause must parse.
  const protectedText = normalized
    .replace(/genero e ciencia/g, "genero ciencia")
    .replace(/antes ou depois/g, "antes ou_depois")
    .replace(/minha escolha e|acho que e/g, "escolho");
  const parts = protectedText.split(
    /\s+(?:e depois|depois|em seguida|e ai|e)(?=\s+(?!(?:a |o )?(?:um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|primeir[ao]|segund[ao]|terceir[ao]|quart[ao]|quint[ao]|sext[ao]|setim[ao]|oitav[ao]|[1-8])\b)[a-z])\s+/,
  );
  if (parts.length > 8) return { error: "Peça no máximo oito ações por vez." };
  const commands = [];
  for (const part of parts) {
    const parsed = parsePart(part.replace(/ou_depois/g, "ou depois"));
    if (!parsed)
      return {
        error:
          "Não entendi uma parte do pedido. Diga, por exemplo, mostra Helcy e abre a pesquisa.",
      };
    commands.push(...parsed);
  }
  if (!commands.length || commands.length > 16)
    return { error: "Peça uma sequência mais curta." };
  return { commands };
}
function validAction(c) {
  if (!c || typeof c.action !== "string") return false;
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
  const knownScientist = scientistValues.some((s) => s.id === c.value);
  const enums = {
    page: [...Object.values(pages), "genero"],
    game: [...Object.values(games), ...scientistValues.map((s) => s.id)],
    scroll: ["next", "previous", "top", "bottom"],
    timeline: ["next", "previous"],
    universe: [
      "left",
      "right",
      "up",
      "down",
      "zoom-in",
      "zoom-out",
      "reset",
      "legend",
      "close",
    ],
    filter: [
      "Todos",
      "Física",
      "Química",
      "Matemática",
      "Computação",
      "Biologia",
      "Astronomia",
      "Medicina",
    ],
    section: [
      "biografia",
      "descoberta",
      "barreiras",
      "legado",
      "segredo",
      "fontes",
      "metodo",
      "formacao",
    ],
  };
  if (Object.hasOwn(enums, c.action)) return enums[c.action].includes(c.value);
  if (["scientist", "answer-name"].includes(c.action)) return knownScientist;
  if (c.action === "research") return !c.value || knownScientist;
  if (c.action === "search")
    return typeof c.value === "string" && c.value.length <= 100;
  if (["answer", "flip"].includes(c.action))
    return /^[1-8]$/.test(c.value || "");
  if (c.action === "flip-two") return /^[1-8],[1-8]$/.test(c.value || "");
  if (c.action === "move") return /^[1-7]:(up|down)$/.test(c.value || "");
  if (c.action === "timeline-year")
    return (
      /^\d{4}$/.test(c.value || "") &&
      Number(c.value) >= 1800 &&
      Number(c.value) <= 2100
    );
  return ["hint", "next", "check", "replay", "back"].includes(c.action);
}
module.exports = { normalize, parseSequence, parsePart, validAction };
