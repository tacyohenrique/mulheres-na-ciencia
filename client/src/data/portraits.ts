export interface Portrait {
  /** O que a foto mostra, para quem usa leitor de tela. */
  description: string;
  /** Só entra crédito conferido na página de origem da foto. */
  credit?: { author: string; license: string; source: string };
}

export const portraits: Record<string, Portrait> = {
  "marie-curie": {
    description:
      "Marie Curie de frente, com o cabelo grisalho preso e roupa escura, em foto colorizada.",
    credit: {
      author: "Henri Manuel, cerca de 1920 (versão colorizada)",
      license: "domínio público",
      source:
        "https://commons.wikimedia.org/wiki/File:Marie_Curie_c._1920s.jpg",
    },
  },
  "rosalind-franklin": {
    description:
      "Rosalind Franklin jovem, de cabelo escuro curto e camisa escura abotoada.",
  },
  "ada-lovelace": {
    description:
      "Pintura de Ada Lovelace de vestido escuro com rendas, flores no cabelo e um leque na mão.",
    credit: {
      author: "Alfred Edward Chalon, aquarela de cerca de 1840",
      license: "domínio público",
      source:
        "https://commons.wikimedia.org/wiki/File:Ada_Lovelace_portrait.jpg",
    },
  },
  "katherine-johnson": {
    description:
      "Katherine Johnson sorrindo, de óculos, sentada em um escritório da NASA.",
    credit: {
      author: "NASA, 1966 (restauração de Adam Cuerden)",
      license: "domínio público",
      source:
        "https://commons.wikimedia.org/wiki/File:Katherine_Johnson_at_NASA,_in_1966.jpg",
    },
  },
  "emmy-noether": {
    description:
      "Emmy Noether jovem, de cabelo preso, blusa clara listrada e laço escuro no pescoço.",
    credit: {
      author: "autoria desconhecida, antes de 1910",
      license: "domínio público",
      source: "https://commons.wikimedia.org/wiki/File:Noether.jpg",
    },
  },
  "lise-meitner": {
    description:
      "Lise Meitner de roupa escura, com o rosto apoiado em uma das mãos.",
  },
  "grace-hopper": {
    description:
      "Grace Hopper de óculos, com o uniforme e o quepe da Marinha dos Estados Unidos.",
  },
  "hedy-lamarr": {
    description:
      "Hedy Lamarr de chapéu preto de aba larga e luvas longas de renda.",
  },
  "chien-shiung-wu": {
    description:
      "Chien-Shiung Wu de jaleco claro, atrás de um equipamento de laboratório.",
    credit: {
      author: "Smithsonian Institution",
      license: "sem restrições de direito autoral conhecidas",
      source:
        "https://commons.wikimedia.org/wiki/File:Chien-shiung_Wu_(1912-1997)_(cropped).jpg",
    },
  },
  "dorothy-hodgkin": {
    description:
      "Dorothy Hodgkin de cabelo ondulado e blusa listrada com um laço grande.",
  },
  "barbara-mcclintock": {
    description:
      "Barbara McClintock mais velha, de óculos, olhando para o lado.",
  },
  "vera-rubin": {
    description:
      "Vera Rubin de óculos, trabalhando em um aparelho que mede espectros de luz.",
    credit: {
      author: "NOIRLab/NSF/AURA, 1974",
      license: "CC BY 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Vera_Rubin_measuring_spectra.jpg",
    },
  },
  "tu-youyou": {
    description:
      "Tu Youyou de óculos e jaleco branco, trabalhando em uma bancada de laboratório.",
  },
  "mae-jemison": {
    description:
      "Mae Jemison sorrindo, de macacão da NASA, com a bandeira dos Estados Unidos e um modelo de ônibus espacial.",
    credit: {
      author: "NASA, 1987 (versão em preto e branco)",
      license: "domínio público",
      source:
        "https://commons.wikimedia.org/wiki/File:Mae_Jemison_-_Official_portrait_of_1987_astronaut_candidate.jpg",
    },
  },
  "cecilia-payne": {
    description:
      "Cecilia Payne-Gaposchkin de cabelo claro preso e blusa escura.",
  },
};
