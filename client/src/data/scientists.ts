import { helcy } from "./helcy";
// ============================================================
// DADOS: 15 Cientistas com informações completas
// Cada uma tem: bio, descoberta, experimentos, barreiras de gênero
// ============================================================

export interface Scientist {
  id: number;
  slug: string;
  name: string;
  birthYear?: number;
  deathYear?: number;
  nationality: string;
  field: string;
  fieldCategory: string;
  tagline: string;
  mainDiscovery: string;
  bio: string[];
  experiments: {
    title: string;
    description: string;
    type: "game" | "interactive" | "visualization";
  }[];
  genderBarriers: string[];
  awards: { name: string; year: number; description: string }[];
  legacy: string;
  funFact: string;
  glowColor: string;
  starSize: number;
  secretFact: string;
  quote: string;
  imageUrl: string;
  localImage?: string; // ex: '/scientists/marie-curie.jpg'
  position: { x: number; y: number; z: number };
}

/**
 * Helper para obter a imagem da cientista, priorizando a local.
 */
export function getScientistImage(scientist: Scientist): string {
  return scientist.localImage || scientist.imageUrl;
}

export const scientists: Scientist[] = [
  {
    id: 0,
    slug: "marie-curie",
    name: "Marie Curie",
    birthYear: 1867,
    deathYear: 1934,
    nationality: "Polonesa-Francesa",
    field: "Física e Química",
    fieldCategory: "Física",
    tagline:
      "Radioatividade, polônio e rádio: dois Nobels em áreas diferentes.",
    mainDiscovery:
      "Marie Curie investigou a radioatividade e descobriu polônio e rádio com Pierre Curie. Recebeu o Nobel de Física em 1903, com Pierre e Henri Becquerel, e o de Química em 1911.",
    bio: [
      "Nascida em Varsóvia, Marie estudou em Paris e desenvolveu pesquisas sobre materiais radioativos.",
      "Com Pierre Curie, investigou minerais e identificou dois novos elementos. O trabalho combinava medidas físicas e separações químicas.",
      "Em 1906, assumiu a posição de professora de Física Geral na Sorbonne, a primeira mulher nesse posto.",
    ],
    experiments: [
      {
        title: "Contador Geiger",
        description: "Detecte partículas radioativas como Marie Curie",
        type: "interactive",
      },
      {
        title: "Separação do Rádio",
        description: "Simule o processo de extração do Rádio da pechblenda",
        type: "game",
      },
    ],
    genderBarriers: [
      "Em 1906, foi a primeira mulher a ocupar a posição de professora de Física Geral na Sorbonne.",
    ],
    awards: [
      {
        name: "Nobel de Física",
        year: 1903,
        description:
          "Pelas pesquisas sobre fenômenos de radiação, com Pierre Curie e Henri Becquerel",
      },
      {
        name: "Nobel de Química",
        year: 1911,
        description: "Pela descoberta dos elementos Polônio e Rádio",
      },
      {
        name: "Medalha Davy",
        year: 1903,
        description: "Pela descoberta do Rádio",
      },
    ],
    legacy:
      "Seu trabalho ajudou a construir o conhecimento sobre radioatividade usado na pesquisa e na medicina. Aplicações médicas exigem controle de dose e proteção.",
    funFact:
      "Foi a primeira pessoa a receber dois Prêmios Nobel, em Física e Química.",
    glowColor: "#00BFFF",
    starSize: 5,
    secretFact:
      "O Nobel de Física de 1903 reconheceu pesquisas sobre os fenômenos de radiação descobertos por Becquerel.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Marie_Curie_c._1920s.jpg/440px-Marie_Curie_c._1920s.jpg",
    localImage: "/scientists/marie-curie.jpg",
    position: { x: 0, y: 0, z: 0 },
  },
  {
    id: 1,
    slug: "rosalind-franklin",
    name: "Rosalind Franklin",
    birthYear: 1920,
    deathYear: 1958,
    nationality: "Britânica",
    field: "Biofísica e Cristalografia",
    fieldCategory: "Biologia",
    tagline: "Uma imagem de difração ajudou a revelar a estrutura do DNA.",
    mainDiscovery:
      "Rosalind Franklin e Raymond Gosling obtiveram a Foto 51. Seus dados de difração de raios-X foram essenciais para a elaboração do modelo da dupla hélice do DNA.",
    bio: [
      "Franklin foi uma pesquisadora britânica que estudou estruturas de materiais com raios-X.",
      "No King’s College London, seu trabalho com Gosling produziu evidências sobre a organização do DNA.",
      "A história da Foto 51 permite discutir como dados são interpretados e como o crédito científico é distribuído.",
    ],
    experiments: [
      {
        title: "Difração de Raios-X",
        description: "Veja como raios-X revelam a estrutura molecular",
        type: "visualization",
      },
      {
        title: "Montagem do DNA",
        description: "Monte a hélice dupla com as bases corretas",
        type: "interactive",
      },
    ],
    genderBarriers: [
      "A história da Foto 51 envolve o uso de seus dados por outros pesquisadores e a discussão sobre o crédito científico.",
    ],
    awards: [],
    legacy:
      "Investigar a estrutura do DNA ajuda a compreender hereditariedade e biologia molecular. A construção desse conhecimento envolveu diferentes pesquisadores.",
    funFact:
      "A Foto 51 é um padrão de difração, não uma fotografia convencional da molécula.",
    glowColor: "#A855F7",
    starSize: 4,
    secretFact:
      "A Foto 51 foi obtida em 1952, antes da publicação do modelo da dupla hélice em 1953.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Rosalind_Franklin.jpg/440px-Rosalind_Franklin.jpg",
    localImage: "/scientists/rosalind-franklin.jpg",
    position: { x: 10, y: 5, z: -5 },
  },
  {
    id: 2,
    slug: "ada-lovelace",
    name: "Ada Lovelace",
    birthYear: 1815,
    deathYear: 1852,
    nationality: "Britânica",
    field: "Matemática e Computação",
    fieldCategory: "Computação",
    tagline: "Ela imaginou máquinas trabalhando com símbolos, além de números.",
    mainDiscovery:
      "Ada Lovelace publicou em 1843 notas sobre a Máquina Analítica de Charles Babbage, incluindo uma sequência de operações para números de Bernoulli. Também discutiu usos da máquina além do cálculo.",
    bio: [
      "Ada teve formação matemática e colaborou com Charles Babbage.",
      "Ao traduzir um artigo de Luigi Menabrea, acrescentou notas extensas sobre a Máquina Analítica.",
      "É frequentemente chamada de primeira programadora; a extensão de sua contribuição e da colaboração com Babbage é discutida por historiadores.",
    ],
    experiments: [
      {
        title: "Primeiro Algoritmo",
        description:
          "Execute o algoritmo de Ada para calcular Números de Bernoulli",
        type: "interactive",
      },
      {
        title: "Máquina de Babbage",
        description: "Veja como a Máquina Analítica funcionaria",
        type: "visualization",
      },
    ],
    genderBarriers: [
      "Sua formação matemática era incomum para uma mulher de sua época.",
      "Historiadores discutem a extensão de sua contribuição e da colaboração com Babbage.",
    ],
    awards: [
      {
        name: "Linguagem Ada (DoD)",
        year: 1980,
        description:
          "O Departamento de Defesa dos EUA nomeou uma linguagem de programação em sua homenagem",
      },
      {
        name: "Dia Ada Lovelace",
        year: 2009,
        description:
          "Segundo terça-feira de outubro — celebração de mulheres em STEM",
      },
    ],
    legacy:
      "Programas representam instruções e dados. Sua visão de manipular símbolos ajuda a explicar por que computadores hoje trabalham com texto, som e imagens.",
    funFact:
      "Ada considerou a possibilidade de uma máquina compor música quando relações musicais pudessem ser representadas por regras.",
    glowColor: "#F59E0B",
    starSize: 5,
    secretFact:
      "As notas de Ada foram publicadas em 1843, quando a Máquina Analítica ainda era um projeto.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Ada_Lovelace_portrait.jpg/440px-Ada_Lovelace_portrait.jpg",
    localImage: "/scientists/ada-lovelace.jpg",
    position: { x: -10, y: -5, z: 5 },
  },
  {
    id: 3,
    slug: "katherine-johnson",
    name: "Katherine Johnson",
    birthYear: 1918,
    deathYear: 2020,
    nationality: "Americana",
    field: "Matemática e Física Espacial",
    fieldCategory: "Física",
    tagline:
      "Matemática que ajudou a calcular e verificar trajetórias espaciais.",
    mainDiscovery:
      "Katherine Johnson trabalhou no cálculo de trajetórias e na verificação de resultados para missões espaciais da NASA, incluindo os programas Mercury e Apollo.",
    bio: [
      "Katherine Johnson foi uma matemática americana que trabalhou em pesquisa aeronáutica e espacial.",
      "Em 1962, John Glenn pediu que ela verificasse os cálculos produzidos pelos computadores para seu voo orbital.",
      "Seu trabalho destaca a importância de conferir resultados, inclusive quando são produzidos por máquinas.",
    ],
    experiments: [
      {
        title: "Calculadora de Órbita",
        description:
          "Calcule a trajetória correta para a cápsula reentrar na Terra",
        type: "interactive",
      },
      {
        title: "Trajetória Apollo",
        description: "Simule o caminho da Terra à Lua",
        type: "visualization",
      },
    ],
    genderBarriers: [
      "Sua trajetória no NACA e na NASA se desenvolveu em um período de segregação racial e barreiras à participação de mulheres.",
    ],
    awards: [
      {
        name: "Medalha Presidencial da Liberdade",
        year: 2015,
        description: "Maior honraria civil dos Estados Unidos",
      },
      {
        name: "Medalha de Ouro do Congresso",
        year: 2019,
        description:
          "Reconhecimento histórico por seu papel na corrida espacial",
      },
    ],
    legacy:
      "Trajetórias precisam de cálculos e verificação para orientar missões com segurança. A atividade convida a pensar na checagem de resultados computacionais.",
    funFact:
      "Antes do voo orbital de John Glenn, ela conferiu os cálculos dos computadores eletrônicos.",
    glowColor: "#10B981",
    starSize: 5,
    secretFact:
      "Sua contribuição para a exploração espacial envolveu trabalho matemático em equipe.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Katherine_Johnson_at_NASA%2C_in_1966.jpg/440px-Katherine_Johnson_at_NASA%2C_in_1966.jpg",
    localImage: "/scientists/katherine-johnson.jpg",
    position: { x: 5, y: 15, z: 10 },
  },
  {
    id: 4,
    slug: "emmy-noether",
    name: "Emmy Noether",
    birthYear: 1882,
    deathYear: 1935,
    nationality: "Alemã",
    field: "Matemática e Física Teórica",
    fieldCategory: "Física",
    tagline: "Simetrias ajudam a explicar o que se conserva na física.",
    mainDiscovery:
      "Emmy Noether demonstrou relações entre simetrias contínuas e leis de conservação. Também realizou contribuições fundamentais para a álgebra abstrata.",
    bio: [
      "Emmy Noether foi uma matemática alemã que trabalhou em álgebra e física matemática.",
      "Seus teoremas de 1918 relacionam certas simetrias de sistemas físicos às quantidades conservadas.",
      "Expulsa de Göttingen pelo regime nazista em 1933, passou a trabalhar no Bryn Mawr College, nos Estados Unidos.",
    ],
    experiments: [
      {
        title: "Simetria e Conservação",
        description: "Veja como a rotação de um objeto conserva seu momento",
        type: "visualization",
      },
      {
        title: "Álgebra Abstrata",
        description: "Explore as estruturas matemáticas criadas por Noether",
        type: "interactive",
      },
    ],
    genderBarriers: [
      "Em 1933, foi expulsa da Universidade de Göttingen pelo regime nazista e seguiu para o Bryn Mawr College.",
    ],
    awards: [
      {
        name: "Prêmio Ackermann–Teubner",
        year: 1932,
        description: "Pela excelência em pesquisa matemática",
      },
    ],
    legacy:
      "Leis de conservação são ferramentas para estudar movimentos e processos físicos. Elas conectam a matemática à descrição da natureza.",
    funFact:
      "Seu trabalho liga uma ideia abstrata, a simetria, a grandezas físicas como energia e momento.",
    glowColor: "#EF4444",
    starSize: 4,
    secretFact:
      "Uma simetria no tempo pode estar associada à conservação de energia, nas condições do teorema.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Noether.jpg/440px-Noether.jpg",
    localImage: "/scientists/emmy-noether.jpg",
    position: { x: -15, y: 10, z: -10 },
  },
  {
    id: 5,
    slug: "lise-meitner",
    name: "Lise Meitner",
    birthYear: 1878,
    deathYear: 1968,
    nationality: "Austríaca-Sueca",
    field: "Física Nuclear",
    fieldCategory: "Física",
    tagline: "Com Otto Frisch, explicou a divisão do núcleo atômico.",
    mainDiscovery:
      "Lise Meitner e Otto Frisch interpretaram a fissão nuclear, explicando a divisão de um núcleo pesado a partir de resultados experimentais de Otto Hahn e Fritz Strassmann.",
    bio: [
      "Lise Meitner foi uma física que pesquisou radioatividade e processos nucleares.",
      "Sua interpretação com Otto Frisch ajudou a compreender resultados obtidos na investigação do urânio.",
      "A fissão envolve a divisão de núcleos; a fusão, por sua vez, envolve a união de núcleos leves.",
    ],
    experiments: [
      {
        title: "Fissão Nuclear",
        description: "Simule a divisão de um átomo de Urânio",
        type: "game",
      },
      {
        title: "Cadeia de Reações",
        description: "Veja como uma reação em cadeia gera energia",
        type: "visualization",
      },
    ],
    genderBarriers: [
      "O Nobel de Química de 1944 foi concedido a Otto Hahn. A interpretação de Meitner e Frisch é parte essencial da história da fissão.",
    ],
    awards: [
      {
        name: "Prêmio Enrico Fermi",
        year: 1966,
        description:
          "Reconhecimento tardio por sua contribuição à física nuclear",
      },
      {
        name: "Elemento Meitnério (Mt)",
        year: 1997,
        description: "O elemento 109 foi nomeado em sua homenagem",
      },
    ],
    legacy:
      "A fissão libera energia e está presente no funcionamento de reatores nucleares. Entender o processo também envolve discutir seus riscos e responsabilidades.",
    funFact: "Fissão e fusão são processos diferentes: dividir e unir núcleos.",
    glowColor: "#F472B6",
    starSize: 4,
    secretFact:
      "A descoberta da fissão reúne evidências experimentais e interpretação teórica de diferentes pesquisadores.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Lise_Meitner_1900.jpg/440px-Lise_Meitner_1900.jpg",
    localImage: "/scientists/lise-meitner.jpg",
    position: { x: -5, y: -15, z: -15 },
  },
  {
    id: 6,
    slug: "grace-hopper",
    name: "Grace Hopper",
    birthYear: 1906,
    deathYear: 1992,
    nationality: "Americana",
    field: "Ciência da Computação",
    fieldCategory: "Computação",
    tagline: "Programar com linguagens mais próximas da escrita humana.",
    mainDiscovery:
      "Grace Hopper desenvolveu o A-0 e liderou trabalhos com FLOW-MATIC. Essas iniciativas influenciaram o desenvolvimento coletivo do COBOL.",
    bio: [
      "Grace Hopper foi uma pesquisadora americana da computação.",
      "Trabalhou em ferramentas para traduzir instruções de programação em operações executáveis por computadores.",
      "O desenvolvimento de linguagens de alto nível envolveu muitas pessoas; sua trajetória é parte dessa história coletiva.",
    ],
    experiments: [
      {
        title: "O Primeiro Compilador",
        description: "Traduza palavras em inglês para código binário",
        type: "interactive",
      },
      {
        title: "Caça ao Bug",
        description: "Encontre a mariposa que está travando o sistema",
        type: "game",
      },
    ],
    genderBarriers: [
      "O reconhecimento de sua trajetória ajuda a apresentar mulheres na história da programação e do desenvolvimento de linguagens.",
    ],
    awards: [
      {
        name: "Medalha Nacional de Tecnologia",
        year: 1991,
        description: "Reconhecimento de sua contribuição tecnológica",
      },
      {
        name: "Medalha Presidencial da Liberdade",
        year: 2016,
        description: "Reconhecimento póstumo por sua liderança tecnológica",
      },
    ],
    legacy:
      "Compiladores ajudam a transformar código em instruções executáveis. Linguagens de alto nível permitem expressar problemas sem escrever cada operação da máquina.",
    funFact:
      "FLOW-MATIC utilizava instruções próximas do inglês e influenciou o COBOL.",
    glowColor: "#60A5FA",
    starSize: 4,
    secretFact:
      "COBOL foi desenvolvido coletivamente; sua história não deve ser atribuída a uma única pessoa.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Commodore_Grace_M._Hopper%2C_USN_%28covered%29.jpg/440px-Commodore_Grace_M._Hopper%2C_USN_%28covered%29.jpg",
    localImage: "/scientists/grace-hopper.jpg",
    position: { x: 15, y: -10, z: 5 },
  },
  {
    id: 7,
    slug: "hedy-lamarr",
    name: "Hedy Lamarr",
    birthYear: 1914,
    deathYear: 2000,
    nationality: "Austríaca-Americana",
    field: "Invenção e Telecomunicações",
    fieldCategory: "Computação",
    tagline:
      "Uma atriz e um compositor criaram uma proposta de salto de frequência.",
    mainDiscovery:
      "Hedy Lamarr e George Antheil desenvolveram um sistema de comunicação com mudanças sincronizadas de frequência para dificultar interferências.",
    bio: [
      "Hedy Lamarr foi atriz e inventora. Colaborou com o compositor George Antheil.",
      "A proposta fazia transmissor e receptor alternarem frequências de maneira sincronizada.",
      "Essa invenção faz parte da história do espalhamento espectral; tecnologias modernas de comunicação foram desenvolvidas por muitas equipes.",
    ],
    experiments: [
      {
        title: "Salto de Frequência",
        description:
          "Tente interceptar um sinal que muda de canal constantemente",
        type: "game",
      },
      {
        title: "Como o Wi-Fi funciona",
        description: "Veja a tecnologia de Hedy em ação no seu celular",
        type: "visualization",
      },
    ],
    genderBarriers: [
      "É conhecida pelo cinema, mas sua contribuição técnica com George Antheil também faz parte de sua história.",
      "Foi incluída no National Inventors Hall of Fame em 2014.",
    ],
    awards: [
      {
        name: "Pioneer Award (EFF)",
        year: 1997,
        description:
          "Reconhecimento por sua contribuição às comunicações digitais",
      },
      {
        name: "National Inventors Hall of Fame",
        year: 2014,
        description: "Indução póstuma por sua patente de salto de frequência",
      },
    ],
    legacy:
      "A atividade apresenta a ideia de resistir a interferências em comunicação. Ela ajuda a explicar um princípio, sem afirmar que Lamarr inventou sozinha Wi-Fi ou Bluetooth.",
    funFact: "Seu parceiro na invenção, George Antheil, era compositor.",
    glowColor: "#C084FC",
    starSize: 4,
    secretFact:
      "Para o sistema funcionar, transmissor e receptor precisam acompanhar a mesma sequência de frequências.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Hedy_lamarr_p_bg_fixed.jpg/440px-Hedy_lamarr_p_bg_fixed.jpg",
    localImage: "/scientists/hedy-lamarr.jpg",
    position: { x: 20, y: 0, z: -10 },
  },
  {
    id: 8,
    slug: "chien-shiung-wu",
    name: "Chien-Shiung Wu",
    birthYear: 1912,
    deathYear: 1997,
    nationality: "Chinesa-Americana",
    field: "Física Experimental",
    fieldCategory: "Física",
    tagline:
      "Um experimento mostrou que nem todo processo respeita a simetria de espelho.",
    mainDiscovery:
      "Chien-Shiung Wu e colaboradores realizaram um experimento que demonstrou violação de paridade no decaimento beta. O resultado mostrou que essa simetria não é conservada em todas as interações.",
    bio: [
      "Wu foi uma física experimental que trabalhou em processos nucleares.",
      "Com pesquisadores do National Bureau of Standards, testou uma hipótese sobre paridade usando cobalto-60 em baixas temperaturas.",
      "Os resultados, obtidos entre o fim de 1956 e o início de 1957, mudaram a compreensão das interações fracas.",
    ],
    experiments: [
      {
        title: "O Experimento de Wu",
        description: "Veja como os elétrons preferem uma direção no decaimento",
        type: "visualization",
      },
      {
        title: "Simetria Violada",
        description: "Teste a paridade em diferentes sistemas físicos",
        type: "interactive",
      },
    ],
    genderBarriers: [
      "O Nobel de Física de 1957 foi concedido aos teóricos Tsung-Dao Lee e Chen-Ning Yang. Wu e a equipe experimental não receberam esse prêmio.",
    ],
    awards: [
      {
        name: "Prêmio Wolf de Física",
        year: 1978,
        description: "Uma das primeiras pessoas premiadas na área de Física",
      },
      {
        name: "Medalha Nacional de Ciências",
        year: 1975,
        description: "Maior honra científica dos EUA",
      },
    ],
    legacy:
      "A experiência mostra como uma hipótese aparentemente universal pode ser revisada por evidências. O resultado se refere a processos específicos, não a toda simetria do universo.",
    funFact:
      "O teste exigiu resfriamento e controle cuidadoso da orientação dos núcleos.",
    glowColor: "#3B82F6",
    starSize: 4,
    secretFact:
      "A equipe experimental incluía Wu, Ernest Ambler, Raymond Hayward, Dale Hoppes e Ralph Hudson.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Chien-shiung_Wu_%281912-1997%29_in_1958.jpg/440px-Chien-shiung_Wu_%281912-1997%29_in_1958.jpg",
    localImage: "/scientists/chien-shiung-wu.jpg",
    position: { x: -20, y: -5, z: 10 },
  },
  {
    id: 9,
    slug: "dorothy-hodgkin",
    name: "Dorothy Hodgkin",
    birthYear: 1910,
    deathYear: 1994,
    nationality: "Britânica",
    field: "Química e Cristalografia",
    fieldCategory: "Química",
    tagline: "Raios-X ajudaram a revelar estruturas de moléculas importantes.",
    mainDiscovery:
      "Dorothy Hodgkin determinou estruturas de moléculas por cristalografia de raios-X, incluindo penicilina e vitamina B12. Recebeu o Nobel de Química em 1964.",
    bio: [
      "Dorothy Hodgkin foi uma química britânica que estudou estruturas moleculares.",
      "Na cristalografia, padrões de difração são utilizados para inferir a organização dos átomos.",
      "Seu trabalho também alcançou a estrutura da insulina e ampliou o conhecimento sobre moléculas biológicas.",
    ],
    experiments: [
      {
        title: "Mapa de Densidade",
        description: "Transforme pontos de luz na estrutura da Penicilina",
        type: "interactive",
      },
      {
        title: "Crescimento de Cristais",
        description: "Veja como cristais perfeitos são formados para análise",
        type: "visualization",
      },
    ],
    genderBarriers: [
      "Recebeu o Nobel de Química de 1964 pelo trabalho de determinação de estruturas de substâncias bioquímicas.",
    ],
    awards: [
      {
        name: "Prêmio Nobel de Química",
        year: 1964,
        description:
          "Pela determinação das estruturas de substâncias bioquímicas importantes",
      },
      {
        name: "Ordem do Mérito",
        year: 1965,
        description:
          "Segunda mulher na história a receber esta honra britânica",
      },
    ],
    legacy:
      "A estrutura de moléculas ajuda a compreender suas propriedades e funções. Cristalografia combina experimentos, matemática e interpretação.",
    funFact:
      "Conhecer a fórmula de uma molécula não revela automaticamente sua forma tridimensional.",
    glowColor: "#14B8A6",
    starSize: 4,
    secretFact:
      "Uma imagem de difração é uma evidência a ser interpretada, não uma fotografia direta dos átomos.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Dorothy_Hodgkin_1945.jpg/440px-Dorothy_Hodgkin_1945.jpg",
    localImage: "/scientists/dorothy-hodgkin.jpg",
    position: { x: 0, y: -20, z: 20 },
  },
  {
    id: 10,
    slug: "barbara-mcclintock",
    name: "Barbara McClintock",
    birthYear: 1902,
    deathYear: 1992,
    nationality: "Americana",
    field: "Genética",
    fieldCategory: "Biologia",
    tagline: "O genoma tem elementos que podem mudar de posição.",
    mainDiscovery:
      "Barbara McClintock descobriu elementos genéticos móveis ao pesquisar milho. Recebeu o Nobel de Fisiologia ou Medicina em 1983.",
    bio: [
      "Barbara McClintock foi uma pesquisadora americana da genética.",
      "Ao observar cromossomos e padrões de pigmentação do milho, investigou mudanças na organização e na atividade de elementos genéticos.",
      "Seu trabalho mostrou que o genoma possui mecanismos dinâmicos de reorganização.",
    ],
    experiments: [
      {
        title: "O Milho de Barbara",
        description: "Cruze diferentes tipos de milho e veja os genes saltando",
        type: "game",
      },
      {
        title: "Cromossomos em Movimento",
        description: "Observe como a transposição muda o código genético",
        type: "visualization",
      },
    ],
    genderBarriers: [
      "Seus resultados sobre elementos móveis contrariavam ideias então correntes sobre o genoma.",
      "Recebeu sozinha o Nobel de Fisiologia ou Medicina de 1983.",
    ],
    awards: [
      {
        name: "Prêmio Nobel de Medicina",
        year: 1983,
        description: "Pela descoberta dos elementos genéticos móveis",
      },
      {
        name: "Medalha Nacional de Ciências",
        year: 1970,
        description: "Reconhecimento por sua persistência e visão",
      },
    ],
    legacy:
      "Os elementos transponíveis ampliaram a compreensão de como genomas se organizam e mudam. A genética envolve observar padrões e testar explicações.",
    funFact:
      "Padrões de cor nos grãos de milho ajudaram a investigar elementos genéticos móveis.",
    glowColor: "#84CC16",
    starSize: 4,
    secretFact:
      "Elementos móveis podem alterar a atividade de genes; o genoma não funciona como uma lista imutável.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Barbara_McClintock_%281902-1992%29_at_the_Cold_Spring_Harbor_Laboratory_in_1947.jpg/440px-Barbara_McClintock_%281902-1992%29_at_the_Cold_Spring_Harbor_Laboratory_in_1947.jpg",
    localImage: "/scientists/barbara-mcclintock.jpg",
    position: { x: 10, y: -20, z: -10 },
  },
  {
    id: 11,
    slug: "vera-rubin",
    name: "Vera Rubin",
    birthYear: 1928,
    deathYear: 2016,
    nationality: "Americana",
    field: "Astronomia",
    fieldCategory: "Astronomia",
    tagline:
      "O movimento das galáxias revelou um problema para a matéria visível.",
    mainDiscovery:
      "Vera Rubin, Kent Ford e colaboradores mediram curvas de rotação de galáxias. Os resultados fortaleceram as evidências de matéria escura.",
    bio: [
      "Vera Rubin foi uma astrônoma americana que estudou movimentos de galáxias.",
      "Com Kent Ford e colaboradores, mediu velocidades de rotação em diferentes regiões de galáxias.",
      "A matéria visível, sozinha, não explica os movimentos observados. Essas medições são evidências, não fotografias diretas de matéria escura.",
    ],
    experiments: [
      {
        title: "Curva de Rotação",
        description: "Adicione matéria escura para manter a galáxia unida",
        type: "game",
      },
      {
        title: "O Universo Invisível",
        description: "Veja a diferença entre matéria visível e escura",
        type: "visualization",
      },
    ],
    genderBarriers: [
      "Sua trajetória é uma referência para discutir o acesso de mulheres à astronomia e o reconhecimento das equipes científicas.",
    ],
    awards: [
      {
        name: "Medalha de Ouro da Royal Astronomical Society",
        year: 1996,
        description: "Primeira mulher a receber desde 1828",
      },
      {
        name: "Observatório Vera C. Rubin",
        year: 2020,
        description:
          "O grande telescópio no Chile foi nomeado em sua homenagem",
      },
    ],
    legacy:
      "Suas medições ajudam a investigar a composição do universo. Comparar previsão e observação é parte central do trabalho científico.",
    funFact:
      "Uma curva de rotação compara velocidades em diferentes distâncias do centro de uma galáxia.",
    glowColor: "#6366F1",
    starSize: 4,
    secretFact:
      "Kent Ford desenvolveu instrumentos utilizados nas medições realizadas com Rubin.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Vera_Rubin_at_the_telescope.jpg/440px-Vera_Rubin_at_the_telescope.jpg",
    localImage: "/scientists/vera-rubin.jpg",
    position: { x: -20, y: 20, z: 0 },
  },
  {
    id: 12,
    slug: "tu-youyou",
    name: "Tu Youyou",
    birthYear: 1930,
    deathYear: undefined,
    nationality: "Chinesa",
    field: "Farmacologia e Medicina",
    fieldCategory: "Medicina",
    tagline: "Pesquisa de plantas e testes levaram à artemisinina.",
    mainDiscovery:
      "Tu Youyou liderou pesquisas que levaram à descoberta da artemisinina, utilizada em tratamentos contra a malária. Recebeu parte do Nobel de Fisiologia ou Medicina de 2015.",
    bio: [
      "Tu Youyou é uma pesquisadora chinesa que trabalhou no Projeto 523.",
      "Sua equipe examinou conhecimentos sobre plantas e testou extratos na busca por substâncias contra a malária.",
      "O método de extração em baixa temperatura foi importante para obter um extrato ativo. A descoberta exigiu pesquisa e avaliação científica.",
    ],
    experiments: [
      {
        title: "Extração a Frio",
        description: "Encontre a temperatura certa para isolar a Artemisinina",
        type: "game",
      },
      {
        title: "Combate ao Parasita",
        description:
          "Veja como o remédio destrói o parasita da malária no sangue",
        type: "visualization",
      },
    ],
    genderBarriers: [
      "O trabalho ocorreu em uma equipe do Projeto 523. A descoberta deve ser apresentada com esse contexto coletivo.",
    ],
    awards: [
      {
        name: "Prêmio Nobel de Medicina",
        year: 2015,
        description: "Pela descoberta da terapia contra a malária",
      },
      {
        name: "Prêmio Lasker",
        year: 2011,
        description: "Reconhecimento internacional por salvar milhões de vidas",
      },
    ],
    legacy:
      "Seu trabalho mostra como conhecimentos anteriores podem inspirar hipóteses verificáveis. A artemisinina faz parte de tratamentos, não de uma receita caseira apresentada neste site.",
    funFact:
      "A leitura de um texto antigo inspirou uma mudança no método de extração, que depois precisou ser testada.",
    glowColor: "#10B981",
    starSize: 4,
    secretFact:
      "A atividade destaca o controle de condições experimentais, como temperatura de extração.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Tu_Youyou_Lasker_Award_2011.jpg/440px-Tu_Youyou_Lasker_Award_2011.jpg",
    localImage: "/scientists/tu-youyou.jpg",
    position: { x: 20, y: 20, z: 20 },
  },
  {
    id: 13,
    slug: "mae-jemison",
    name: "Mae Jemison",
    birthYear: 1956,
    deathYear: undefined,
    nationality: "Americana",
    field: "Medicina e Engenharia Espacial",
    fieldCategory: "Astronomia",
    tagline: "Medicina e engenharia em uma missão espacial.",
    mainDiscovery:
      "Mae Jemison foi a primeira mulher afro-americana a viajar ao espaço, na missão STS-47 do Endeavour em 1992.",
    bio: [
      "Mae Jemison tem formação em engenharia química e medicina.",
      "Foi selecionada como astronauta pela NASA e participou da missão STS-47 em 1992.",
      "Seu percurso reúne diferentes áreas do conhecimento e permite discutir pesquisa e saúde em ambientes espaciais.",
    ],
    experiments: [
      {
        title: "Gravidade Zero",
        description: "Realize experimentos médicos em órbita",
        type: "interactive",
      },
      {
        title: "Viagem Interestelar",
        description: "Planeje uma missão para a estrela mais próxima",
        type: "visualization",
      },
    ],
    genderBarriers: [
      "Foi a primeira mulher afro-americana a viajar ao espaço. Sua trajetória amplia as referências de participação na ciência.",
    ],
    awards: [
      {
        name: "National Women's Hall of Fame",
        year: 1993,
        description:
          "Reconhecimento de sua trajetória na ciência e na exploração espacial",
      },
    ],
    legacy:
      "O estudo da vida em microgravidade conecta exploração espacial e biologia. Sua trajetória amplia as referências de quem pode participar da ciência.",
    funFact: "Sua formação combina engenharia química e medicina.",
    glowColor: "#F59E0B",
    starSize: 4,
    secretFact: "A missão STS-47 aconteceu em setembro de 1992.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Mae_Carol_Jemison.jpg/440px-Mae_Carol_Jemison.jpg",
    localImage: "/scientists/mae-jemison.jpg",
    position: { x: 0, y: 20, z: -20 },
  },
  {
    id: 14,
    slug: "cecilia-payne",
    name: "Cecilia Payne",
    birthYear: 1900,
    deathYear: 1979,
    nationality: "Britânica-Americana",
    field: "Astronomia e Astrofísica",
    fieldCategory: "Astronomia",
    tagline: "A luz das estrelas revela sua composição.",
    mainDiscovery:
      "Cecilia Payne-Gaposchkin demonstrou em sua tese de 1925 a grande abundância de hidrogênio e hélio nas estrelas, usando a interpretação de espectros estelares.",
    bio: [
      "Cecilia Payne estudou ciências na Inglaterra e seguiu para o Harvard College Observatory.",
      "Sua pesquisa de doutorado relacionou linhas espectrais, temperatura e composição das estrelas.",
      "Sua trajetória também registra dificuldades de reconhecimento e de avanço profissional enfrentadas por mulheres na astronomia.",
    ],
    experiments: [
      {
        title: "Espectro Estelar",
        description: "Analise a luz do Sol para identificar seus elementos",
        type: "interactive",
      },
      {
        title: "Cozinha de Estrelas",
        description: "Veja como o Hidrogênio vira Hélio no coração do Sol",
        type: "visualization",
      },
    ],
    genderBarriers: [
      "Enfrentou descrédito e assédio durante sua formação na Inglaterra.",
      "Em Harvard, teve dificuldades de remuneração e de reconhecimento profissional documentadas pela história do observatório.",
    ],
    awards: [
      {
        name: "Prêmio Henry Norris Russell",
        year: 1976,
        description: "Reconhecimento por suas contribuições à astronomia",
      },
      {
        name: "Medalha Rittenhouse",
        year: 1961,
        description: "Pela excelência em astrofísica",
      },
    ],
    legacy:
      "A espectroscopia permite estudar objetos distantes por meio da luz. Esse conhecimento ajuda a investigar a composição e a evolução das estrelas.",
    funFact:
      "A intensidade de uma linha espectral depende das condições físicas, além da quantidade do elemento.",
    glowColor: "#A855F7",
    starSize: 4,
    secretFact:
      "Interpretar um espectro exige considerar a temperatura: linha mais forte não significa, sozinha, maior abundância.",
    quote: "",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Cecilia_Payne-Gaposchkin_%281900-1979%29.jpg/440px-Cecilia_Payne-Gaposchkin_%281900-1979%29.jpg",
    localImage: "/scientists/cecilia-payne.jpg",
    position: { x: -10, y: 0, z: -20 },
  },
  helcy,
];

/**
 * Buscar cientista pelo slug
 */
export function getScientistBySlug(slug: string): Scientist | undefined {
  return scientists.find((s) => s.slug === slug);
}

/**
 * Mapeamento de cores por categoria de campo científico
 */
export const fieldColors: Record<string, string> = {
  Física: "#00BFFF",
  Química: "#A855F7",
  Matemática: "#F59E0B",
  Computação: "#10B981",
  Biologia: "#84CC16",
  Astronomia: "#9395FF",
  Medicina: "#EC4899",
  default: "#00BFFF",
};
