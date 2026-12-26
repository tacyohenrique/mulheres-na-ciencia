import { challenges } from "@/data/challenges";
import { scientists } from "@/data/scientists";
export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
const extraClues: Record<string, string> = {
  "helcy-galindo":
    "Minha pesquisa envolveu amostras de Ponta de Pedras, em Goiana.",
  "marie-curie":
    "Minhas pesquisas combinaram medidas físicas e separações químicas.",
  "rosalind-franklin":
    "Uma evidência do meu trabalho foi obtida em 1952 e ajudou a estudar uma dupla hélice.",
  "ada-lovelace":
    "Minhas notas de 1843 descreviam operações para números de Bernoulli.",
  "katherine-johnson": "Meu trabalho envolveu os programas Mercury e Apollo.",
  "emmy-noether": "Também fiz contribuições à álgebra abstrata.",
  "lise-meitner":
    "Trabalhei com Otto Frisch na interpretação de resultados sobre núcleos pesados.",
  "grace-hopper": "Trabalhei no A-0 e no FLOW-MATIC.",
  "hedy-lamarr":
    "Minha invenção exigia transmissor e receptor seguindo a mesma sequência de frequências.",
  "chien-shiung-wu": "Meu experimento estudou o decaimento beta do cobalto-60.",
  "dorothy-hodgkin": "Recebi o Nobel de Química em 1964.",
  "barbara-mcclintock": "Recebi o Nobel de Fisiologia ou Medicina em 1983.",
  "vera-rubin": "Trabalhei com Kent Ford medindo velocidades em galáxias.",
  "tu-youyou": "Minha equipe participou do Projeto 523.",
  "mae-jemison": "Viajei na missão STS-47 em setembro de 1992.",
  "cecilia-payne": "Minha tese de 1925 investigou a composição das estrelas.",
};
export function identityDeck(size = 5) {
  return shuffle(challenges)
    .slice(0, size)
    .map((c) => ({
      ...c,
      clues: shuffle([
        ...c.clues,
        scientists
          .find((s) => s.slug === c.slug)!
          .funFact.replace("Ada considerou", "Imaginei"),
        extraClues[c.slug],
      ]).slice(0, 3),
      options: shuffle([
        scientists.find((s) => s.slug === c.slug)!,
        ...shuffle(scientists.filter((s) => s.slug !== c.slug)).slice(0, 3),
      ]),
    }));
}
export const contributions: Record<string, string> = {
  "helcy-galindo":
    "Taxonomia de esponjas e descrição de Clathria repens com sua equipe",
  "marie-curie": "Pesquisa de radioatividade, polônio e rádio",
  "rosalind-franklin": "Difração de raios-X e estrutura do DNA",
  "ada-lovelace": "Notas e algoritmo para a Máquina Analítica",
  "katherine-johnson": "Cálculo e verificação de trajetórias espaciais",
  "emmy-noether": "Simetrias e leis de conservação",
  "lise-meitner": "Interpretação da fissão nuclear com Otto Frisch",
  "grace-hopper": "Compiladores e linguagens de programação",
  "hedy-lamarr": "Salto de frequência com George Antheil",
  "chien-shiung-wu": "Experimento sobre violação de paridade",
  "dorothy-hodgkin": "Estruturas moleculares por cristalografia",
  "barbara-mcclintock": "Elementos transponíveis no genoma",
  "vera-rubin": "Curvas de rotação e evidências de matéria escura",
  "tu-youyou": "Artemisinina e tratamentos contra malária",
  "mae-jemison": "Medicina, engenharia e missão espacial",
  "cecilia-payne": "Hidrogênio e hélio na composição das estrelas",
};
export function memoryDeck() {
  return shuffle(
    shuffle(scientists)
      .slice(0, 4)
      .flatMap((s) => [
        { id: s.slug + ":nome", pair: s.slug, text: s.name },
        { id: s.slug + ":obra", pair: s.slug, text: contributions[s.slug] },
      ]),
  );
}
export const milestones = [
  {
    id: "ada",
    year: 1843,
    text: "Ada Lovelace publica suas notas sobre a Máquina Analítica",
  },
  {
    id: "curie",
    year: 1898,
    text: "Marie e Pierre Curie anunciam polônio e rádio",
  },
  {
    id: "noether",
    year: 1918,
    text: "Emmy Noether publica seu teorema de simetrias",
  },
  {
    id: "payne",
    year: 1925,
    text: "Cecilia Payne apresenta sua tese sobre estrelas",
  },
  { id: "franklin", year: 1952, text: "Franklin e Gosling obtêm a Foto 51" },
  { id: "jemison", year: 1992, text: "Mae Jemison viaja ao espaço" },
  {
    id: "helcy",
    year: 2014,
    text: "Galindo, Hooper e Pinheiro descrevem Clathria repens",
  },
];
