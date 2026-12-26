export interface Challenge {
  slug: string;
  title: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  application: string;
  applicationOptions: string[];
  applicationCorrect: number;
  applicationExplanation: string;
  clues: string[];
}
export const challenges: Challenge[] = [
  {
    slug: "marie-curie",
    title: "O que atravessa a barreira?",
    question:
      "Um detector indica radiação atrás de uma folha de papel. Qual conclusão é válida?",
    options: [
      "Pode haver radiação beta ou gama; papel não bloqueia tudo.",
      "Toda radiação foi eliminada.",
      "É possível identificar o elemento apenas com esse dado.",
    ],
    correct: 0,
    explanation:
      "Papel pode deter partículas alfa. Beta e gama têm outros poderes de penetração. Um único teste não identifica a fonte.",
    application: "Qual cuidado acompanha o uso médico de radiação?",
    applicationOptions: [
      "Controlar dose e exposição com profissionais capacitados.",
      "Aumentar sempre a exposição.",
      "Dispensar proteção porque a radiação é invisível.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Radiação pode ajudar em diagnóstico e tratamento, mas dose e proteção importam.",
    clues: [
      "Estudou radioatividade.",
      "Pesquisou polônio e rádio.",
      "Recebeu Nobels de Física e Química.",
    ],
  },
  {
    slug: "rosalind-franklin",
    title: "Leia a evidência",
    question:
      "Uma imagem de difração mostra um padrão em X. Como usar esse resultado?",
    options: [
      "Como evidência para investigar uma estrutura helicoidal.",
      "Como fotografia direta das bases do DNA.",
      "Como prova de que o DNA é plano.",
    ],
    correct: 0,
    explanation:
      "Difração permite inferir estruturas a partir de padrões; não é uma foto convencional da molécula.",
    application: "Se uma fita contém A–G–T–C, qual é sua complementar?",
    applicationOptions: ["T–C–A–G", "A–G–T–C", "C–T–G–A"],
    applicationCorrect: 0,
    applicationExplanation:
      "Na complementaridade do DNA, A pareia com T e G com C.",
    clues: [
      "Trabalhou com difração de raios-X.",
      "Investigou a estrutura do DNA.",
      "Seu trabalho está associado à Foto 51.",
    ],
  },
  {
    slug: "ada-lovelace",
    title: "Execute o algoritmo",
    question:
      "Uma máquina começa em 2. Dobre o valor e depois some 3. Qual é a saída?",
    options: ["7", "10", "5"],
    correct: 0,
    explanation: "A ordem faz parte do algoritmo: 2 × 2 = 4; depois 4 + 3 = 7.",
    application:
      "O que acontece ao trocar a ordem por somar 3 e depois dobrar?",
    applicationOptions: [
      "O resultado vira 10.",
      "O resultado continua 7.",
      "A máquina deixa de calcular.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Algoritmos são sequências precisas de instruções. Mudar a sequência pode mudar a saída.",
    clues: [
      "Escreveu sobre uma máquina mecânica de cálculo.",
      "Imaginou usos além dos números.",
      "Publicou notas sobre a Máquina Analítica em 1843.",
    ],
  },
  {
    slug: "katherine-johnson",
    title: "Confira a trajetória",
    question:
      "Em um modelo simplificado, o veículo percorre 6 km a cada segundo por 4 segundos. Qual distância percorre?",
    options: ["24 km", "10 km", "1,5 km"],
    correct: 0,
    explanation:
      "Velocidade constante vezes tempo dá a distância neste modelo. Trajetórias reais exigem cálculos mais complexos.",
    application:
      "O computador e sua conta deram resultados diferentes. O que fazer?",
    applicationOptions: [
      "Rever unidades, dados e cálculo antes de usar a rota.",
      "Aceitar o computador sem conferir.",
      "Somar os resultados diferentes.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Verificação independente é parte do trabalho científico; Katherine verificou cálculos de missões espaciais.",
    clues: [
      "Foi matemática na NASA.",
      "Trabalhou com trajetórias espaciais.",
      "Verificou cálculos para o voo orbital de John Glenn.",
    ],
  },
  {
    slug: "emmy-noether",
    title: "Encontre a simetria",
    question:
      "Você repete um experimento hoje e amanhã sob as mesmas condições. As leis usadas permanecem iguais. Que simetria é essa?",
    options: [
      "Translação no tempo.",
      "Mudança de material.",
      "Aumento de temperatura.",
    ],
    correct: 0,
    explanation:
      "Invariância por translação no tempo está ligada à conservação de energia no contexto do teorema.",
    application:
      "Num sistema ideal isolado, a energia potencial diminui e a cinética aumenta. O que acompanha a mudança?",
    applicationOptions: [
      "A energia total permanece constante.",
      "A energia total desaparece.",
      "A energia se torna massa obrigatoriamente.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Transformação de energia não significa perda da energia total de um sistema isolado ideal.",
    clues: [
      "Trabalhou com álgebra e física matemática.",
      "Relacionou simetrias a leis de conservação.",
      "Seu teorema foi publicado em 1918.",
    ],
  },
  {
    slug: "lise-meitner",
    title: "Interprete a fissão",
    question:
      "Um núcleo pesado se divide em núcleos menores e libera energia. Qual processo foi descrito?",
    options: ["Fissão nuclear.", "Fusão nuclear.", "Evaporação."],
    correct: 0,
    explanation:
      "Meitner e Otto Frisch interpretaram a fissão: divisão de um núcleo pesado.",
    application: "Qual processo é diferente da fissão?",
    applicationOptions: [
      "Fusão: união de núcleos leves.",
      "Divisão de um núcleo pesado.",
      "Liberação de energia na divisão nuclear.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Fissão divide; fusão une. Ambas são processos nucleares, não simples reações químicas.",
    clues: [
      "Foi física nascida em Viena.",
      "Trabalhou na interpretação da divisão do núcleo.",
      "Explicou a fissão com Otto Frisch.",
    ],
  },
  {
    slug: "grace-hopper",
    title: "Traduza as instruções",
    question:
      "Você escreveu instruções em uma linguagem de programação. Qual ferramenta pode traduzi-las para outra forma executável?",
    options: ["Um compilador.", "Um microscópio.", "Um sensor de luz."],
    correct: 0,
    explanation:
      "Hopper foi pioneira no desenvolvimento de compiladores, aproximando programação de linguagens mais compreensíveis.",
    application:
      "O programa traduziu corretamente, mas calculou errado. O que pode existir?",
    applicationOptions: [
      "Um erro de lógica no algoritmo.",
      "Garantia de que toda resposta está correta.",
      "Prova de que o computador está desligado.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Compilar não prova que a lógica resolve o problema. É preciso verificar os resultados.",
    clues: [
      "Foi pioneira da computação.",
      "Desenvolveu ferramentas de tradução de programas.",
      "Seu trabalho contribuiu para linguagens como COBOL.",
    ],
  },
  {
    slug: "hedy-lamarr",
    title: "Mude de frequência",
    question:
      "Um sinal fica interferido em um canal. Qual estratégia se relaciona à invenção de Lamarr e George Antheil?",
    options: [
      "Alternar frequências de forma coordenada.",
      "Usar sempre o mesmo canal interferido.",
      "Desligar permanentemente o receptor.",
    ],
    correct: 0,
    explanation:
      "O salto de frequência requer que transmissor e receptor acompanhem a sequência.",
    application:
      "Se só o transmissor muda de frequência, o que pode acontecer?",
    applicationOptions: [
      "O receptor deixa de acompanhar o sinal.",
      "A comunicação melhora automaticamente.",
      "Todas as interferências desaparecem.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Coordenação é essencial. A invenção integra a história de técnicas de comunicação por espalhamento espectral.",
    clues: [
      "Também foi atriz.",
      "Co-inventou um sistema de comunicação.",
      "Trabalhou em salto de frequência com George Antheil.",
    ],
  },
  {
    slug: "chien-shiung-wu",
    title: "Teste a hipótese",
    question:
      "Uma teoria prevê um resultado, mas um experimento confiável mostra outro. Qual é a atitude científica?",
    options: [
      "Revisar a hipótese e conferir a evidência.",
      "Apagar os dados diferentes.",
      "Manter a teoria sem investigar.",
    ],
    correct: 0,
    explanation:
      "O experimento de Wu mostrou violação de paridade em decaimento beta, desafiando uma suposição da física.",
    application: "Por que repetir medidas e controlar condições?",
    applicationOptions: [
      "Para avaliar se o resultado é consistente.",
      "Para garantir a teoria antes de medir.",
      "Para escolher apenas dados favoráveis.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Controles e repetição ajudam a distinguir evidência de erro experimental.",
    clues: [
      "Foi física experimental.",
      "Trabalhou com decaimento beta.",
      "Seu experimento testou a conservação de paridade.",
    ],
  },
  {
    slug: "dorothy-hodgkin",
    title: "Reconstrua a molécula",
    question:
      "Para entender uma molécula complexa, qual evidência se relaciona ao trabalho de Hodgkin?",
    options: [
      "Padrões de difração de raios-X de cristais.",
      "Apenas a cor da embalagem.",
      "A temperatura da sala, sozinha.",
    ],
    correct: 0,
    explanation:
      "Hodgkin usou cristalografia de raios-X para determinar estruturas de moléculas importantes.",
    application: "Por que conhecer a estrutura de uma molécula ajuda?",
    applicationOptions: [
      "Permite investigar sua função e interações.",
      "Dispensa qualquer experimento.",
      "Garante que toda molécula é um medicamento.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Estrutura ajuda a compreender interações, mas aplicações exigem outras etapas de pesquisa.",
    clues: [
      "Foi cristalógrafa.",
      "Estudou estruturas como vitamina B12 e insulina.",
      "Recebeu o Nobel de Química de 1964.",
    ],
  },
  {
    slug: "barbara-mcclintock",
    title: "Genes em movimento",
    question:
      "Você observa que uma sequência muda de posição no genoma. Qual conceito se relaciona a McClintock?",
    options: [
      "Elementos transponíveis.",
      "Órbita planetária.",
      "Evaporação celular.",
    ],
    correct: 0,
    explanation:
      "Elementos transponíveis são sequências capazes de mudar de posição no genoma.",
    application: "Por que comparar muitas amostras de milho?",
    applicationOptions: [
      "Para investigar padrões de herança e variação.",
      "Para garantir que todos têm a mesma cor.",
      "Para eliminar qualquer variação.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "McClintock investigou milho e relacionou alterações cromossômicas a padrões observados.",
    clues: [
      "Investigou genética do milho.",
      "Estudou cromossomos.",
      "Descobriu elementos transponíveis.",
    ],
  },
  {
    slug: "vera-rubin",
    title: "Leia a galáxia",
    question:
      "Estrelas externas giram mais rápido do que o esperado com a matéria visível. Qual hipótese merece investigação?",
    options: [
      "Há massa que não estamos observando pela luz.",
      "Todas as estrelas estão paradas.",
      "A velocidade prova que não há gravidade.",
    ],
    correct: 0,
    explanation:
      "Curvas de rotação estudadas por Rubin e colaboradores fortaleceram evidências de matéria escura.",
    application: "Matéria escura significa que já sabemos sua composição?",
    applicationOptions: [
      "Não; há evidências gravitacionais, mas a natureza continua em pesquisa.",
      "Sim; é simplesmente poeira visível.",
      "Sim; são apenas lâmpadas apagadas.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Uma evidência de massa não determina automaticamente do que ela é feita.",
    clues: [
      "Foi astrônoma.",
      "Mediu movimentos de estrelas em galáxias.",
      "Seu trabalho fortaleceu evidências de matéria escura.",
    ],
  },
  {
    slug: "tu-youyou",
    title: "Investigue uma pista",
    question:
      "Um texto antigo sugere uma planta. Qual deve ser o próximo passo científico?",
    options: [
      "Testar extratos e avaliar eficácia e segurança.",
      "Tratar todos sem testar.",
      "Supor que toda planta é segura.",
    ],
    correct: 0,
    explanation:
      "Tu Youyou combinou estudo de conhecimentos tradicionais e investigação experimental no desenvolvimento da artemisinina.",
    application: "Qual problema está ligado à artemisinina?",
    applicationOptions: [
      "Tratamento da malária.",
      "Cálculo de órbitas.",
      "Montagem de computadores.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "A artemisinina é um composto importante em tratamentos contra malária. Medicamentos exigem orientação profissional.",
    clues: [
      "Pesquisou substâncias de plantas.",
      "Seu trabalho contribuiu para tratamentos da malária.",
      "Recebeu o Nobel de Medicina de 2015.",
    ],
  },
  {
    slug: "mae-jemison",
    title: "Planeje o experimento",
    question:
      "Uma missão compara células em condições diferentes. O que torna a comparação mais útil?",
    options: [
      "Controlar as outras condições e registrar resultados.",
      "Mudar todas as condições ao mesmo tempo.",
      "Registrar só o resultado esperado.",
    ],
    correct: 0,
    explanation:
      "Comparações precisam de controles. Jemison foi médica, engenheira e astronauta e participou de pesquisa em uma missão espacial.",
    application: "Qual contribuição caracteriza sua trajetória?",
    applicationOptions: [
      "Unir formação científica e trabalho como astronauta.",
      "Inventar a fotografia de raios-X.",
      "Descobrir os elementos polônio e rádio.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Em 1992, Jemison tornou-se a primeira mulher negra a viajar ao espaço.",
    clues: [
      "Tem formação em medicina e engenharia.",
      "Participou de uma missão no Endeavour.",
      "Foi a primeira mulher negra no espaço.",
    ],
  },
  {
    slug: "cecilia-payne",
    title: "Leia a luz das estrelas",
    question:
      "A luz de uma estrela tem linhas características. O que elas ajudam a investigar?",
    options: [
      "Sua composição e condições físicas.",
      "O nome dado à estrela, diretamente.",
      "A idade de quem observa.",
    ],
    correct: 0,
    explanation:
      "Espectros contêm evidências dos elementos e de condições físicas; precisam ser interpretados com modelos.",
    application: "Quais elementos dominam a composição das estrelas?",
    applicationOptions: [
      "Hidrogênio e hélio.",
      "Ferro e ouro.",
      "Carbono e chumbo.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "Payne demonstrou a predominância de hidrogênio e hélio nas estrelas em sua pesquisa.",
    clues: [
      "Foi astrônoma.",
      "Usou espectros para estudar estrelas.",
      "Demonstrou a predominância de hidrogênio e hélio.",
    ],
  },
  {
    slug: "helcy-galindo",
    title: "Uma espécie, muitas evidências",
    question:
      "Uma esponja era laranja no mar e ficou castanho-clara em etanol. O que isso permite concluir?",
    options: [
      "A preservação pode mudar a cor; é preciso comparar outras características.",
      "A mudança de cor prova que surgiu uma nova espécie.",
      "A cor sozinha identifica qualquer esponja.",
    ],
    correct: 0,
    explanation:
      "O artigo mostra o mesmo exemplar em diferentes condições. Identificação combina forma, esqueleto, espículas e comparação com descrições.",
    application:
      "Para comparar esta coleta com pesquisas futuras, o que deve acompanhar a amostra?",
    applicationOptions: [
      "Local, data, condições da coleta e registro em uma coleção científica.",
      "Somente uma fotografia sem legenda.",
      "Um nome popular sem registro do local.",
    ],
    applicationCorrect: 0,
    applicationExplanation:
      "O artigo registra local, data e códigos da coleção UFPEPOR. Esses dados permitem consultar e comparar os exemplares.",
    clues: [
      "Pesquisou esponjas marinhas do litoral norte de Pernambuco.",
      "É professora e mestre em Biologia Animal pela UFPE.",
      "É primeira autora do artigo de 2014 que descreveu Clathria (Thalysias) repens.",
    ],
  },
];
