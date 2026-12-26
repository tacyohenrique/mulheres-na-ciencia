// One public catalog consumed by the browser, API and Alexa build.
export const games = ["memoria", "identidade", "cronologia", "taxonomia"];
export const sections = [
  "biografia",
  "descoberta",
  "barreiras",
  "legado",
  "segredo",
  "fontes",
  "metodo",
  "formacao",
];
export const tourControls = [
  "start",
  "pause",
  "resume",
  "next",
  "previous",
  "skip",
  "end",
  "repeat",
  "summarize",
  "new",
];
export const stageCatalog = {
  universo: {
    title: "Um universo de descobertas",
    notes: [
      "Cada estrela representa uma cientista; as cores indicam áreas.",
      "Mostre a diversidade de períodos e campos de pesquisa.",
    ],
    target: "universo",
  },
  acervo: {
    title: "Conheça as cientistas",
    notes: [
      "O acervo reúne 16 trajetórias.",
      "Convide o público a explorar as biografias depois da apresentação.",
    ],
    target: "cientistas",
  },
  historia: {
    title: "Histórias que mudaram a ciência",
    notes: [
      "Relacione a descoberta com o cotidiano.",
      "A pesquisa depende de evidências e colaboração; destaque também as barreiras enfrentadas.",
    ],
    target: "scientist",
  },
  timeline: {
    title: "Ciência através do tempo",
    notes: [
      "Percorra a linha do tempo, sem ler cada evento.",
      "Conecte diferentes gerações de pesquisadoras.",
    ],
    target: "timeline",
  },
  helcy: {
    title: "Ciência perto de nós: Helcy",
    notes: [
      "Helcy Galindo é professora, bióloga e mestre em Biologia Animal pela UFPE.",
      "Clathria (Thalysias) repens foi descrita em equipe por Galindo, Hooper e Pinheiro, em 2014.",
      "A identificação de esponjas exige coleta, comparação e microscopia.",
    ],
    target: "helcy",
  },
  jogos: {
    title: "Agora é com o grupo",
    notes: [
      "Apresente memória, identidade, cronologia e taxonomia, além dos desafios individuais.",
      "Leia as pistas e deixe o público decidir. O percurso espera sua autorização para continuar.",
    ],
    target: "game",
  },
  encerramento: {
    title: "Continue explorando",
    notes: [
      "Mostre as conquistas registradas neste navegador.",
      "Convide o público a conhecer outras cientistas e a pesquisa da comunidade.",
    ],
    target: "conquistas",
  },
};
const times = {
  5: [40, 25, 50, 35, 65, 65, 20],
  8: [60, 45, 90, 60, 100, 100, 25],
  10: [70, 50, 120, 75, 125, 130, 30],
};
export function presetTour(minutes = 8) {
  if (!times[minutes]) throw new Error("Duração padrão inválida");
  return {
    version: 1,
    minutes,
    stages: Object.keys(stageCatalog).map((kind, i) => ({
      kind,
      seconds: times[minutes][i],
      ...(kind === "historia"
        ? { scientist: "rosalind-franklin", includeAda: minutes !== 5 }
        : {}),
      ...(kind === "jogos" ? { game: "identidade" } : {}),
    })),
  };
}
export function validateTour(plan, slugs) {
  if (
    !plan ||
    plan.version !== 1 ||
    !Number.isInteger(plan.minutes) ||
    plan.minutes < 5 ||
    plan.minutes > 30 ||
    !Array.isArray(plan.stages) ||
    !plan.stages.length ||
    plan.stages.length > 24
  )
    return null;
  if (
    Object.keys(plan).some((k) => !["version", "minutes", "stages"].includes(k))
  )
    return null;
  let sum = 0;
  const stages = [];
  for (const stage of plan.stages) {
    if (
      !stage ||
      !Object.hasOwn(stageCatalog, stage.kind) ||
      !Number.isInteger(stage.seconds) ||
      stage.seconds < 10 ||
      stage.seconds > 600 ||
      Object.keys(stage).some(
        (k) =>
          ![
            "kind",
            "seconds",
            "scientist",
            "section",
            "game",
            "includeAda",
          ].includes(k),
      )
    )
      return null;
    if (stage.scientist !== undefined && !slugs.includes(stage.scientist))
      return null;
    if (stage.section !== undefined && !sections.includes(stage.section))
      return null;
    if (
      stage.game !== undefined &&
      !games.includes(stage.game) &&
      !slugs.includes(stage.game)
    )
      return null;
    if (stage.kind === "historia" && !stage.scientist) return null;
    if (stage.kind === "jogos" && !stage.game) return null;
    if (stage.includeAda !== undefined && typeof stage.includeAda !== "boolean")
      return null;
    sum += stage.seconds;
    stages.push({ ...stage });
  }
  return sum === plan.minutes * 60
    ? { version: 1, minutes: plan.minutes, stages }
    : null;
}
export function stageActions(stage, minutes, slugs) {
  const c = (action, value) => ({
    action,
    ...(value !== undefined ? { value } : {}),
  });
  switch (stage.kind) {
    case "universo":
      return [
        c("page", "universo"),
        c("universe", "reset"),
        ...(minutes === 5
          ? ["rosalind-franklin", "ada-lovelace", "helcy-galindo"]
          : slugs
        ).map((s) => c("scientist", s)),
      ];
    case "acervo":
      return [c("page", "cientistas"), c("filter", "Todos"), c("search", "")];
    case "historia":
      return [
        c("research", stage.scientist),
        c("section", stage.section || "descoberta"),
        c("section", "segredo"),
        ...(stage.includeAda
          ? [c("research", "ada-lovelace"), c("section", "descoberta")]
          : []),
      ];
    case "timeline":
      return [
        c("page", "timeline"),
        c("timeline-year", "2026"),
        ...[
          1843,
          ...(minutes === 10 ? [1898] : []),
          1952,
          2014,
          ...(minutes === 10 ? [2026] : []),
        ].map((y) => c("timeline-year", String(y))),
      ];
    case "helcy":
      return [
        c("research", "helcy-galindo"),
        c("section", "descoberta"),
        c("section", "metodo"),
        ...(minutes > 5
          ? [c("section", "formacao"), c("section", "fontes")]
          : []),
      ];
    case "jogos":
      return [c("page", "desafios"), c("game", stage.game)];
    case "encerramento":
      return [c("page", "conquistas")];
    default:
      return [];
  }
}
export function contextualHelp(view) {
  if (view.tour?.status === "waiting")
    return [
      ...(view.controls?.length
        ? view.controls.slice(0, 2)
        : ["Lê a pergunta"]),
      "Continua o percurso",
    ];
  if (view.tour?.status === "running")
    return ["Pausa o percurso", "Pula esta etapa", "O que posso fazer aqui?"];
  if (view.tour?.status === "paused")
    return ["Continua o percurso", "Repete esta etapa", "Encerra o percurso"];
  if (view.game && view.controls?.length) return view.controls.slice(0, 3);
  if (view.game === "memoria")
    return ["Vira carta um", "Vira cartas dois e três", "Confere o par"];
  if (view.game) return ["Lê a pergunta", "Responde opção um", "Próxima etapa"];
  if (view.page === "/universo")
    return ["Mostra Helcy", "Abre a pesquisa dela", "Aproxima o universo"];
  if (view.page === "/linha-do-tempo")
    return ["Passa os anos", "Volta um acontecimento", "Mostra o ano 2014"];
  if (
    view.selectedScientist &&
    (view.page?.startsWith("/cientistas/") || view.page === "/comunidade")
  )
    return ["Abre a descoberta dela", "Mostra as fontes", "Abre o jogo dela"];
  return ["Mostra o universo", "Abre Helcy", "Joga memória"];
}

// Timing is calculated deterministically; the model only chooses catalog entries.
export function scheduleTour(minutes, stages, slugs) {
  if (
    !Number.isInteger(minutes) ||
    minutes < 5 ||
    minutes > 30 ||
    !Array.isArray(stages) ||
    !stages.length ||
    stages.length > 24
  )
    return null;
  const weights = presetTour(8).stages;
  if (
    stages.some(
      (s) =>
        !s ||
        Object.keys(s).some(
          (k) =>
            !["kind", "scientist", "section", "game", "includeAda"].includes(k),
        ) ||
        !Object.hasOwn(stageCatalog, s.kind),
    )
  )
    return null;
  const sum = stages.reduce(
    (n, s) => n + weights.find((w) => w.kind === s.kind).seconds,
    0,
  );
  const allocated = stages.map((s) => ({
    ...s,
    seconds: Math.max(
      10,
      Math.floor(
        (minutes * 60 * weights.find((w) => w.kind === s.kind).seconds) / sum,
      ),
    ),
  }));
  let remainder = minutes * 60 - allocated.reduce((n, s) => n + s.seconds, 0);
  if (remainder < 0) return null;
  for (let i = 0; remainder > 0; i = (i + 1) % allocated.length, remainder--)
    allocated[i].seconds++;
  return validateTour({ version: 1, minutes, stages: allocated }, slugs);
}
