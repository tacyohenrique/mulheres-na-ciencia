import { helcySources } from "./helcy";
export const scientistSources: Record<
  string,
  { label: string; url: string }[]
> = {
  "helcy-galindo": helcySources,
  "rosalind-franklin": [
    {
      label: "King’s College London · história da Foto 51",
      url: "https://www.kcl.ac.uk/the-story-behind-photograph-51",
    },
    {
      label: "ESA · nome do rover Rosalind Franklin (2019)",
      url: "https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/Exploration/ExoMars/ESA_s_Mars_rover_has_a_name_Rosalind_Franklin",
    },
  ],
  "grace-hopper": [
    {
      label: "Computer History Museum · linguagens de alto nível",
      url: "https://www.computerhistory.org/revolution/story/117",
    },
  ],
  "hedy-lamarr": [
    {
      label: "National Inventors Hall of Fame · Lamarr e Antheil",
      url: "https://www.invent.org/inductees/hedy-lamarr",
    },
  ],
  "vera-rubin": [
    {
      label: "Carnegie Science · Rubin, Ford e matéria escura",
      url: "https://cosmology.carnegiescience.edu/timeline/1978.html",
    },
  ],
  "marie-curie": [
    {
      url: "https://www.nobelprize.org/prizes/chemistry/1911/marie-curie/biographical/",
      label: "Prêmio Nobel · biografia de Marie Curie",
    },
  ],
  "ada-lovelace": [
    {
      url: "https://www.computerhistory.org/babbage/adalovelace",
      label: "Computer History Museum · Ada Lovelace",
    },
  ],
  "katherine-johnson": [
    {
      url: "https://www.nasa.gov/katherine-johnson/",
      label: "NASA · Katherine Johnson",
    },
  ],
  "emmy-noether": [
    {
      url: "https://arxiv.org/abs/1902.01989",
      label: "Pesquisa · um século do teorema de Noether",
    },
  ],
  "lise-meitner": [
    {
      url: "https://www.energy.gov/science/doe-explainsnuclear-fission",
      label: "Departamento de Energia dos EUA · fissão nuclear",
    },
  ],
  "chien-shiung-wu": [
    {
      url: "https://www.nist.gov/pml/fall-parity",
      label: "NIST · a queda da paridade",
    },
  ],
  "dorothy-hodgkin": [
    {
      url: "https://www.nobelprize.org/laureate/230",
      label: "Prêmio Nobel · Dorothy Hodgkin",
    },
  ],
  "barbara-mcclintock": [
    {
      url: "https://www.nobelprize.org/uploads/2018/06/mcclintock-lecture.pdf",
      label: "Prêmio Nobel · palestra de Barbara McClintock",
    },
  ],
  "tu-youyou": [
    {
      url: "https://www.nobelprize.org/prizes/medicine/2015/tu/biographical/",
      label: "Prêmio Nobel · relato de Tu Youyou",
    },
  ],
  "mae-jemison": [
    {
      url: "https://www.nasa.gov/former-astronaut-mae-c-jemison/",
      label: "NASA · Mae Jemison",
    },
  ],
  "cecilia-payne": [
    {
      url: "https://library.cfa.harvard.edu/women-at-hco/cecilia-payne-gaposchkin",
      label: "Harvard · Cecilia Payne-Gaposchkin",
    },
  ],
};
