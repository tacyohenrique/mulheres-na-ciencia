import {
  readPresentation,
  savePresentation,
  removePresentation,
} from "@/lib/presentationStorage";
// ============================================================
// LINHA DO TEMPO: Timeline horizontal interativa
// Acima: conquistas científicas (dourado)
// Abaixo: discriminação e preconceito (vermelho)
// ============================================================

import { useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  presentationEvent,
  type PresentationCommand,
} from "@/lib/presentation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

gsap.registerPlugin(ScrollTrigger);

interface TimelineEvent {
  year: number;
  type: "achievement" | "barrier";
  title: string;
  description: string;
  scientist?: string;
  color?: string;
}

const events: TimelineEvent[] = [
  {
    year: 1843,
    title: "Ada publica suas notas",
    description:
      "Uma sequência de operações para a Máquina Analítica e possibilidades além dos números.",
    scientist: "Ada Lovelace",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1898,
    title: "Polônio e rádio",
    description: "Marie e Pierre Curie anunciam dois novos elementos químicos.",
    scientist: "Marie Curie",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1903,
    title: "Nobel de Física",
    description:
      "Marie Curie recebe o prêmio com Pierre Curie e Henri Becquerel por pesquisas sobre radiação.",
    scientist: "Marie Curie",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1911,
    title: "Nobel de Química",
    description:
      "Marie Curie recebe seu segundo Nobel por seu trabalho com polônio e rádio.",
    scientist: "Marie Curie",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1918,
    title: "Simetrias e conservação",
    description:
      "Emmy Noether publica teoremas que relacionam simetrias a leis de conservação.",
    scientist: "Emmy Noether",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1925,
    title: "A composição das estrelas",
    description:
      "A tese de Cecilia Payne investiga a abundância de hidrogênio e hélio nas estrelas.",
    scientist: "Cecilia Payne",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1933,
    title: "Noether deixa Göttingen",
    description:
      "Expulsa pelo regime nazista, Noether segue para o Bryn Mawr College.",
    scientist: "Emmy Noether",
    type: "barrier",
    color: "#00BFFF",
  },
  {
    year: 1939,
    title: "Interpretação da fissão",
    description:
      "Lise Meitner e Otto Frisch explicam a divisão do núcleo a partir de resultados de Hahn e Strassmann.",
    scientist: "Lise Meitner",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1942,
    title: "Patente de salto de frequência",
    description:
      "Lamarr e Antheil patenteiam uma proposta de comunicação com mudanças sincronizadas de frequência.",
    scientist: "Hedy Lamarr",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1952,
    title: "Foto 51",
    description:
      "Franklin e Raymond Gosling obtêm uma imagem de difração que ajuda a estudar a estrutura do DNA.",
    scientist: "Rosalind Franklin",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1957,
    title: "Teste da paridade",
    description:
      "Wu e colaboradores publicam resultados que demonstram violação de paridade no decaimento beta.",
    scientist: "Chien-Shiung Wu",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1959,
    title: "Desenvolvimento do COBOL",
    description:
      "O desenvolvimento coletivo da linguagem recebe influência do FLOW-MATIC, associado ao trabalho de Hopper.",
    scientist: "Grace Hopper",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1962,
    title: "Verificação para um voo orbital",
    description:
      "Katherine Johnson verifica cálculos dos computadores antes do voo de John Glenn.",
    scientist: "Katherine Johnson",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1964,
    title: "Nobel de Química",
    description:
      "Dorothy Hodgkin recebe o prêmio pela determinação de estruturas de substâncias bioquímicas.",
    scientist: "Dorothy Hodgkin",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1972,
    title: "Pesquisa da artemisinina",
    description:
      "Tu Youyou e sua equipe obtêm a substância que integra tratamentos contra a malária.",
    scientist: "Tu Youyou",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1978,
    title: "Curvas de rotação",
    description:
      "Medições de Rubin, Ford e colaboradores fortalecem evidências de matéria escura.",
    scientist: "Vera Rubin",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1983,
    title: "Nobel pelos elementos móveis",
    description: "Barbara McClintock recebe o Nobel de Fisiologia ou Medicina.",
    scientist: "Barbara McClintock",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 1992,
    title: "Missão STS-47",
    description:
      "Mae Jemison torna-se a primeira mulher afro-americana a viajar ao espaço.",
    scientist: "Mae Jemison",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 2014,
    title: "Uma nova esponja em Pernambuco",
    description:
      "Helcy Galindo, John Hooper e Ulisses Pinheiro descrevem Clathria (Thalysias) repens, encontrada em Ponta de Pedras, Goiana.",
    scientist: "Helcy Galindo",
    type: "achievement",
    color: "#84CC16",
  },
  {
    year: 2015,
    title: "Nobel pela terapia contra malária",
    description: "Tu Youyou recebe parte do Nobel de Fisiologia ou Medicina.",
    scientist: "Tu Youyou",
    type: "achievement",
    color: "#00BFFF",
  },
  {
    year: 2026,
    title: "Ciência Delas na comunidade",
    description:
      "A estação conecta contribuições históricas à ciência de professoras, estudantes e profissionais locais.",
    type: "achievement",
    color: "#00BFFF",
  },
];

function TimelineCard({
  event,
  side,
}: {
  event: TimelineEvent;
  side: "top" | "bottom";
}) {
  const [aberto, definirAberto] = useState(false);
  const isAchievement = event.type === "achievement";
  const color = isAchievement ? event.color || "#00BFFF" : "#EF4444";

  return (
    <button
      type="button"
      aria-expanded={aberto}
      onClick={() => definirAberto(!aberto)}
      className={`absolute ${side === "top" ? "bottom-8" : "top-8"} left-1/2 -translate-x-1/2 w-44 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00BFFF]`}
    >
      <span
        className="block rounded-xl p-3 text-center"
        style={{
          background: `${color}10`,
          border: `1px solid ${color}${aberto ? "60" : "25"}`,
          boxShadow: aberto ? `0 0 20px ${color}20` : "none",
        }}
      >
        <span className="block font-mono text-xs mb-1" style={{ color }}>
          {event.year}
        </span>
        <span className="block text-white font-semibold text-xs leading-tight mb-1">
          {event.title}
        </span>
        {aberto && (
          <span className="text-white/80 text-xs leading-relaxed mt-2 block">
            {event.description}
          </span>
        )}
        {event.scientist && (
          <span className="block mt-1">
            <span className="text-white/70 text-xs">{event.scientist}</span>
          </span>
        )}
      </span>
      {/* Conector para linha */}
      <span
        className="absolute left-1/2 -translate-x-1/2 w-px h-8"
        style={{
          background: `linear-gradient(${side === "top" ? "to bottom" : "to top"}, ${color}60, transparent)`,
          [side === "top" ? "bottom" : "top"]: "-32px",
        }}
      />
    </button>
  );
}

export default function Timeline() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const timelineContainerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true });

  useEffect(() => {
    let frame = 0;
    const consume = () => {
      frame = 0;
      const pending = readPresentation("presentation-timeline");
      if (!pending || !scrollRef.current) return;
      removePresentation("presentation-timeline");
      try {
        const commands = JSON.parse(pending);
        if (!Array.isArray(commands)) return;
        const distance = commands.reduce(
          (total, c) =>
            total +
            (c?.action === "timeline"
              ? c.value === "next"
                ? 220
                : c.value === "previous"
                  ? -220
                  : 0
              : 0),
          0
        );
        scrollRef.current.scrollBy({ left: distance, behavior: "smooth" });
      } catch {
        /* Ignore corrupt queue. */
      }
    };
    const command = (event: Event) => {
      const detail = (event as CustomEvent<PresentationCommand>).detail;
      if (detail.action === "timeline-year" && scrollRef.current) {
        const requested = Number(detail.value);
        const closest = [
          ...scrollRef.current.querySelectorAll<HTMLElement>(
            "[data-voice-year]"
          ),
        ].sort(
          (a, b) =>
            Math.abs(Number(a.dataset.voiceYear) - requested) -
            Math.abs(Number(b.dataset.voiceYear) - requested)
        )[0];
        if (closest)
          scrollRef.current.scrollTo({
            left:
              closest.offsetLeft -
              scrollRef.current.clientWidth / 2 +
              closest.clientWidth / 2,
            behavior: "smooth",
          });
      }
      if (
        (event as CustomEvent<PresentationCommand>).detail.action ===
          "timeline" &&
        !frame
      )
        frame = requestAnimationFrame(consume);
    };
    consume();
    window.addEventListener(presentationEvent, command);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(presentationEvent, command);
    };
  }, []);

  const achievements = events.filter(e => e.type === "achievement");
  const barriers = events.filter(e => e.type === "barrier");

  useEffect(() => {
    // Animate background gradient as user scrolls
    if (timelineContainerRef.current) {
      gsap.fromTo(
        timelineContainerRef.current,
        {
          backgroundImage:
            "linear-gradient(135deg, #000000 0%, #0A0A2E 50%, #000000 100%)",
        },
        {
          scrollTrigger: {
            trigger: timelineContainerRef.current,
            start: "top center",
            end: "bottom center",
            scrub: 1,
            markers: false,
          },
          backgroundImage:
            "linear-gradient(135deg, #0A0A1A 0%, #1a0a2e 50%, #0A0A1A 100%)",
          duration: 1,
        }
      );
    }
  }, []);

  const scroll = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: dir === "left" ? -400 : 400,
        behavior: "smooth",
      });
    }
  };

  return (
    <div
      ref={timelineContainerRef}
      className="min-h-screen overflow-x-clip bg-black transition-colors duration-500"
    >
      <Navbar />
      <main>
        {/* Header */}
        <div ref={headerRef} className="pt-32 pb-16 text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={headerInView ? { opacity: 1, y: 0 } : {}}
          >
            <span className="font-mono text-[#00BFFF] text-xs tracking-widest uppercase mb-4 block">
              200 Anos de História
            </span>
            <h1
              className="font-display font-bold text-white mb-4"
              style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)" }}
            >
              Linha do Tempo
            </h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              Conquistas douradas acima. Barreiras vermelhas abaixo. A história
              real da ciência.
            </p>
          </motion.div>
        </div>

        {/* Legend */}
        <div
          data-voice-page="/linha-do-tempo"
          className="flex flex-wrap justify-center gap-4 mb-8 px-4"
        >
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full bg-[#F59E0B]"
              style={{ boxShadow: "0 0 8px #F59E0B" }}
            />
            <span className="text-white/70 text-sm">
              Conquistas Científicas
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full bg-[#EF4444]"
              style={{ boxShadow: "0 0 8px #EF4444" }}
            />
            <span className="text-white/70 text-sm">
              Discriminação e Barreiras
            </span>
          </div>
        </div>

        {/* Timeline horizontal */}
        <div className="relative px-4 mb-8 bg-gradient-to-b from-black via-transparent to-black py-8">
          <p className="text-center text-sm text-white/80 mb-4">
            Toque em um marco ou use Tab e Enter para ver os detalhes.
          </p>
          {/* Navigation buttons */}
          <button
            aria-label="Marcos anteriores"
            onClick={() => scroll("left")}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ArrowLeft size={16} className="text-white/60" />
          </button>
          <button
            aria-label="Próximos marcos"
            onClick={() => scroll("right")}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ArrowRight size={16} className="text-white/60" />
          </button>

          <div
            ref={scrollRef}
            role="region"
            aria-label="Eventos em ordem de ano"
            className="overflow-x-auto scroll-px-12"
          >
            <div
              className="relative"
              style={{
                width: `${events.length * 200 + 200}px`,
                height: "520px",
              }}
            >
              {/* Linha central com glow */}
              <div
                className="absolute left-0 right-0 h-px"
                style={{
                  top: "50%",
                  background:
                    "linear-gradient(90deg, transparent, rgba(0,191,255,0.6) 10%, rgba(0,191,255,0.6) 90%, transparent)",
                  boxShadow: "0 0 20px rgba(0,191,255,0.3)",
                }}
              />
              {/* Linha de sombra */}
              <div
                className="absolute left-0 right-0 h-1"
                style={{
                  top: "50%",
                  background:
                    "linear-gradient(90deg, transparent, rgba(0,191,255,0.1) 10%, rgba(0,191,255,0.1) 90%, transparent)",
                  transform: "translateY(2px)",
                  filter: "blur(4px)",
                }}
              />

              {/* Pontos dos anos */}
              {events.map((event, i) => {
                const isAchievement = event.type === "achievement";
                const color = isAchievement
                  ? event.color || "#00BFFF"
                  : "#EF4444";
                const x =
                  (i / (events.length - 1)) * (events.length * 200) + 100;

                return (
                  <div
                    key={i}
                    data-voice-year={event.year}
                    id={
                      i === events.length - 1
                        ? "timeline-last-event"
                        : undefined
                    }
                    className="absolute"
                    style={{
                      left: x + "px",
                      top: "50%",
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    {/* Ponto na linha */}
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      whileHover={{ scale: 1.5 }}
                      transition={{ delay: i * 0.05, type: "spring" }}
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: color,
                        boxShadow: `0 0 20px ${color}, 0 0 40px ${color}40`,
                      }}
                    />

                    {/* Card acima (conquistas) ou abaixo (barreiras) */}
                    <TimelineCard
                      event={event}
                      side={isAchievement ? "top" : "bottom"}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary cards */}
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Conquistas */}
            <div>
              <h3 className="font-display font-bold text-[#F59E0B] text-xl mb-6">
                Conquistas Históricas
              </h3>
              <div className="flex flex-col gap-3">
                {achievements.map((event, i) => (
                  <motion.div
                    key={i}
                    data-voice-year={event.year}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-start gap-3 p-3 rounded-xl"
                    style={{
                      background: "rgba(245,158,11,0.05)",
                      border: "1px solid rgba(245,158,11,0.15)",
                    }}
                  >
                    <span className="font-mono text-[#F59E0B] text-xs flex-shrink-0 mt-0.5">
                      {event.year}
                    </span>
                    <div>
                      <p className="text-white font-semibold text-sm">
                        {event.title}
                      </p>
                      <p className="text-white/70 text-xs mt-0.5">
                        {event.scientist}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Barreiras */}
            <div>
              <h3 className="font-display font-bold text-[#EF4444] text-xl mb-6">
                Barreiras Enfrentadas
              </h3>
              <div className="flex flex-col gap-3">
                {barriers.map((event, i) => (
                  <motion.div
                    key={i}
                    data-voice-year={event.year}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-start gap-3 p-3 rounded-xl"
                    style={{
                      background: "rgba(239,68,68,0.05)",
                      border: "1px solid rgba(239,68,68,0.15)",
                    }}
                  >
                    <span className="font-mono text-[#EF4444] text-xs flex-shrink-0 mt-0.5">
                      {event.year}
                    </span>
                    <div>
                      <p className="text-white font-semibold text-sm">
                        {event.title}
                      </p>
                      <p className="text-white/70 text-xs mt-0.5">
                        {event.scientist}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
