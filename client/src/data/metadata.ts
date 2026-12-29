import { scientists } from "./scientists";

const pages: Record<string, [string, string]> = {
  "/": [
    "Mulheres na Ciência",
    "Uma viagem pelas descobertas de cientistas que transformaram o mundo.",
  ],
  "/universo": [
    "Universo",
    "Explore o mapa das cientistas e suas áreas de pesquisa.",
  ],
  "/cientistas": [
    "Cientistas",
    "Pesquise por nome, área, descoberta ou prêmio.",
  ],
  "/linha-do-tempo": [
    "Linha do tempo",
    "Conheça as descobertas e as barreiras que marcaram a história da ciência.",
  ],
  "/genero-e-ciencia": [
    "Gênero e ciência",
    "Explore a participação das mulheres na ciência.",
  ],
  "/desafios": [
    "Desafios",
    "Resolva desafios inspirados em descobertas científicas.",
  ],
  "/laboratorio": [
    "Laboratório",
    "Experimente conceitos da ciência com atividades interativas.",
  ],
  "/quiz": [
    "Quiz",
    "Teste seus conhecimentos sobre cientistas e suas descobertas.",
  ],
  "/conteudos": [
    "Conteúdos",
    "Encontre materiais para aprender e ensinar história da ciência.",
  ],
  "/comunidade": ["Comunidade", "Conheça a comunidade de Mulheres na Ciência."],
  "/conquistas": [
    "Conquistas",
    "Acompanhe o progresso da sua jornada científica.",
  ],
  "/apresentacao": ["Apresentação", "Explore Mulheres na Ciência em grupo."],
};

for (const scientist of scientists) {
  pages["/cientistas/" + scientist.slug] = [scientist.name, scientist.tagline];
}

export const pagePaths = Object.keys(pages);
export function metadata(path: string) {
  const route = path.replace(/\/$/, "") || "/";
  const [name, description] = pages[route] || [
    "Página não encontrada",
    "Explore as páginas de Mulheres na Ciência.",
  ];
  const title = route === "/" ? name : name + " — Mulheres na Ciência";
  const site = (
    import.meta.env?.VITE_SITE_URL ||
    "https://mulheres-na-ciencia-rho.vercel.app"
  ).replace(/\/$/, "");
  return {
    title,
    description,
    url: site + route,
    image: site + "/og-image.png",
  };
}
