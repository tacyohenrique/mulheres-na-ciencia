import { expect, it } from "vitest";
import { createRequire } from "node:module";
const { parseSequence, validAction } = createRequire(import.meta.url)(
  "../../../alexa/lambda/commands.js",
);
const phrases: [string, unknown[]][] = [
  ["bota o jogo das cartas aí mano", [{ action: "game", value: "memoria" }]],
  ["coloca o jogo dos pares visse", [{ action: "game", value: "memoria" }]],
  [
    "abre a merda da pesquisa da mulher biologica que descobriu esponja",
    [{ action: "research", value: "helcy-galindo" }],
  ],
  [
    "mostra a professora das esponjas e abre a descoberta dela",
    [
      { action: "scientist", value: "helcy-galindo" },
      { action: "section", value: "descoberta" },
    ],
  ],
  [
    "mostra Helcy e bota o jogo das cartas e destampa a primeira e a quinta carta",
    [
      { action: "scientist", value: "helcy-galindo" },
      { action: "game", value: "memoria" },
      { action: "flip-two", value: "1,5" },
    ],
  ],
  [
    "quero conhecer a primeira programadora",
    [{ action: "research", value: "ada-lovelace" }],
  ],
  [
    "me leva pra página da Ada",
    [{ action: "research", value: "ada-lovelace" }],
  ],
  [
    "abre pesquisa de quem fez a foto 51",
    [{ action: "research", value: "rosalind-franklin" }],
  ],
  ["abre as medalhas oxente", [{ action: "page", value: "conquistas" }]],
  ["bota estrelas", [{ action: "page", value: "universo" }]],
  ["joga ordenar as descobertas", [{ action: "game", value: "cronologia" }]],
  ["abre o jogo das esponjas", [{ action: "game", value: "taxonomia" }]],
  ["escolho a segunda resposta", [{ action: "answer", value: "2" }]],
  [
    "minha escolha é Marie Curie",
    [{ action: "answer-name", value: "marie-curie" }],
  ],
  ["revela cartas um e cinco", [{ action: "flip-two", value: "1,5" }]],
  ["coloca o terceiro marco para cima", [{ action: "move", value: "3:up" }]],
  ["registra par e joga de novo", [{ action: "next" }, { action: "replay" }]],
  [
    "abre gênero e ciência e abre conquistas",
    [
      { action: "page", value: "genero" },
      { action: "page", value: "conquistas" },
    ],
  ],
  ["abre pesquisa dela", [{ action: "research" }]],
  [
    "abre a curiosidade dessa mulher",
    [{ action: "section", value: "segredo" }],
  ],
];
it.each(phrases)("interpreta sem IA: %s", (text, expected) => {
  expect(parseSequence(text)).toEqual({ commands: expected });
  expect(expected.every(validAction)).toBe(true);
});
it.each([
  "abre pesquisa da mulher que descobriu o rádio",
  "mostra o segredo da pessoa desconhecida",
  "mostra Helcy e apaga as conquistas",
  "mostra Helcy e explica toda a pesquisa",
  "abre Helcy e me diz a chave",
  "mostra Helcy e bota coisa desconhecida",
])("não ignora uma parte desconhecida: %s", (text) =>
  expect(parseSequence(text).error).toBeTruthy(),
);
it("o validador não usa propriedades herdadas", () =>
  expect(validAction({ action: "constructor", value: "x" })).toBe(false));

const scientistNames = createRequire(import.meta.url)(
  "../../../alexa/lambda/scientists.json",
);
it.each(scientistNames.map((s: any) => [s.name.value, s.id]))(
  "todos os nomes: %s",
  (name, slug) => {
    for (const [verb, action] of [
      ["abre", "research"],
      ["mostra", "scientist"],
      ["joga desafio de", "game"],
    ]) {
      expect(parseSequence(verb + " " + name + " aí mano")).toEqual({
        commands: [{ action, value: slug }],
      });
    }
    expect(
      parseSequence("mostra " + name + " e abre pesquisa e desce e volta")
        .commands,
    ).toEqual([
      { action: "scientist", value: slug },
      { action: "research" },
      { action: "scroll", value: "next" },
      { action: "back" },
    ]);
  },
);
