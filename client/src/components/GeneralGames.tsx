import VoiceGameHelp from "./VoiceGameHelp";
import { Atom } from "lucide-react";
import TaxonomyGame from "./TaxonomyGame";
import { useState } from "react";
import { identityDeck, memoryDeck, milestones, shuffle } from "@/lib/gameDeck";
import { scientists } from "@/data/scientists";
import { completeChallenge, storageWarning } from "@/lib/progress";
export const generalGames = [
  {
    id: "taxonomia",
    title: "Missão taxonomista",
    time: "2–3 min",
    description:
      "Observe a esponja da pesquisa de Helcy, reúna evidências e prepare a etiqueta de um exemplar.",
  },
  {
    id: "identidade",
    title: "Quem é a cientista?",
    time: "2–3 min",
    description:
      "Cinco cientistas sorteadas, pistas em ordens diferentes e quatro opções por rodada.",
  },
  {
    id: "memoria",
    title: "Memória das descobertas",
    time: "1–3 min",
    description:
      "Encontre quatro pares: o nome da cientista e sua contribuição. Um novo conjunto a cada partida.",
  },
  {
    id: "cronologia",
    title: "Antes ou depois?",
    time: "2–3 min",
    description:
      "Coloque sete marcos científicos em ordem. Descubra as datas depois de conferir.",
  },
];
export function GeneralGames({ mode }: { mode: string }) {
  const [generation, setGeneration] = useState(0);
  return (
    <section className="challenge-sheet" data-voice-game={mode}>
      <p className="challenge-eyebrow">Atividades do acervo</p>
      <button
        className="challenge-link"
        data-voice-action="replay"
        onClick={() => setGeneration((n) => n + 1)}
      >
        Reiniciar partida
      </button>
      <div key={generation}>
        {mode === "taxonomia" ? (
          <TaxonomyGame />
        ) : mode === "identidade" ? (
          <Identity />
        ) : mode === "memoria" ? (
          <Memory />
        ) : (
          <Chronology />
        )}
      </div>
      <VoiceGameHelp mode={mode} />
    </section>
  );
}
function Finished({ id, replay }: { id: string; replay: () => void }) {
  return (
    <>
      <h2>Atividade concluída</h2>
      <p role="status">
        Conquista registrada
        {storageWarning() ? " nesta sessão" : " neste navegador"}.{" "}
        {generalGames.find((g) => g.id === id)?.title}
      </p>
      {storageWarning() && <p role="alert">{storageWarning()}</p>}
      <button
        data-voice-action="replay"
        className="cosmos-btn"
        onClick={replay}
      >
        Sortear nova partida
      </button>
    </>
  );
}
function Identity() {
  const [deck, setDeck] = useState(() => identityDeck());
  const [round, setRound] = useState(0),
    [revealed, setRevealed] = useState(1);
  const [selected, setSelected] = useState<string | null>(null),
    [done, setDone] = useState(false);
  const current = deck[round],
    solved = selected === current.slug;
  function replay() {
    setDeck(identityDeck());
    setRound(0);
    setRevealed(1);
    setSelected(null);
    setDone(false);
  }
  if (done) return <Finished id="identidade" replay={replay} />;
  function next() {
    if (round === deck.length - 1) {
      completeChallenge("geral:identidade");
      setDone(true);
    } else {
      setRound(round + 1);
      setSelected(null);
      setRevealed(1);
    }
  }
  return (
    <>
      <h2>Quem é a cientista?</h2>
      <p>
        Rodada {round + 1} de {deck.length} · Descubra pela contribuição, sem
        limite de tentativas.
      </p>
      <ol className="clue-list">
        {current.clues.slice(0, revealed).map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ol>
      <button
        data-voice-action="hint"
        className="challenge-link"
        disabled={revealed === 3 || solved}
        onClick={() => setRevealed(revealed + 1)}
      >
        Revelar outra pista ({revealed}/3)
      </button>
      <div className="challenge-options">
        {current.options.map((s, position) => (
          <button
            data-voice-choice={position + 1}
            key={s.slug}
            disabled={solved}
            onClick={() => setSelected(s.slug)}
            className={
              selected === s.slug
                ? solved
                  ? "answer-correct"
                  : "answer-wrong"
                : ""
            }
          >
            <span className="voice-number">{position + 1}</span> {s.name}
          </button>
        ))}
      </div>
      <div role="status" className="challenge-feedback">
        {selected &&
          (solved ? (
            <p>
              Correto! {scientists.find((s) => s.slug === current.slug)?.name}:{" "}
              {current.clues.join(" ")}
            </p>
          ) : (
            <p>Ainda não. Compare as pistas e tente novamente.</p>
          ))}
      </div>
      {solved && (
        <button data-voice-action="next" className="cosmos-btn" onClick={next}>
          {round === deck.length - 1
            ? "Concluir atividade"
            : "Próxima cientista"}
        </button>
      )}
    </>
  );
}
function Memory() {
  const [cards, setCards] = useState(() => memoryDeck()),
    [open, setOpen] = useState<string[]>([]),
    [matched, setMatched] = useState<string[]>([]),
    [done, setDone] = useState(false);
  const chosen = cards.filter((c) => open.includes(c.id));
  const isPair = chosen.length === 2 && chosen[0].pair === chosen[1].pair;
  function flip(id: string) {
    if (open.length === 2 || open.includes(id)) return;
    setOpen([...open, id]);
  }
  function advance() {
    if (isPair) {
      const next = [...matched, chosen[0].pair];
      setMatched(next);
      if (next.length === 4) {
        completeChallenge("geral:memoria");
        setDone(true);
      }
    }
    setOpen([]);
  }
  function replay() {
    setCards(memoryDeck());
    setOpen([]);
    setMatched([]);
    setDone(false);
  }
  if (done) return <Finished id="memoria" replay={replay} />;
  return (
    <>
      <h2>Memória das descobertas</h2>
      <p>
        Encontre uma cientista e sua contribuição. {matched.length} de 4 pares
        encontrados.
      </p>
      <div className="memory-board">
        {cards.map((c, i) => {
          const visible = open.includes(c.id) || matched.includes(c.pair);
          return (
            <button
              data-voice-card={i + 1}
              data-voice-open={open.includes(c.id)}
              key={c.id}
              disabled={
                matched.includes(c.pair) ||
                open.length === 2 ||
                open.includes(c.id)
              }
              aria-label={
                visible ? `Carta ${i + 1}: ${c.text}` : `Virar carta ${i + 1}`
              }
              aria-pressed={visible}
              onClick={() => flip(c.id)}
              className={visible ? "memory-card revealed" : "memory-card"}
            >
              <span className="voice-number">{i + 1}</span>
              {visible ? (
                c.text
              ) : (
                <span aria-hidden="true">
                  <Atom aria-hidden="true" />
                  <small>Virar carta</small>
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div role="status" className="challenge-feedback">
        {open.length === 2 &&
          (isPair ? (
            <p>
              É um par!{" "}
              {scientists.find((s) => s.slug === chosen[0].pair)?.name} —{" "}
              {chosen.find((c) => c.id.endsWith(":obra"))?.text}.
            </p>
          ) : (
            <p>
              Não é o par correspondente. Memorize as cartas e tente de novo.
            </p>
          ))}
      </div>
      {open.length === 2 && (
        <button
          data-voice-action="next"
          className="cosmos-btn"
          onClick={advance}
        >
          {isPair ? "Registrar par" : "Tentar outro par"}
        </button>
      )}
    </>
  );
}
function Chronology() {
  const [order, setOrder] = useState(() => shuffle(milestones)),
    [checked, setChecked] = useState(false),
    [done, setDone] = useState(false);
  const correct = order.every((c, i) => i === 0 || order[i - 1].year < c.year);
  function move(index: number, direction: number) {
    const next = [...order];
    [next[index], next[index + direction]] = [
      next[index + direction],
      next[index],
    ];
    setOrder(next);
    setChecked(false);
  }
  function verify() {
    setChecked(true);
    if (correct) {
      completeChallenge("geral:cronologia");
      setDone(true);
    }
  }
  function replay() {
    setOrder(shuffle(milestones));
    setChecked(false);
    setDone(false);
  }
  if (done)
    return (
      <>
        <Finished id="cronologia" replay={replay} />
        <ol className="clue-list">
          {order.map((c) => (
            <li key={c.id}>
              <strong>{c.year}</strong> · {c.text}
            </li>
          ))}
        </ol>
      </>
    );
  return (
    <>
      <h2>Antes ou depois?</h2>
      <p>
        Organize do mais antigo ao mais recente. Use os botões para mover cada
        marco.
      </p>
      <ol className="timeline-game">
        {order.map((c, i) => (
          <li data-voice-item={i + 1} key={c.id}>
            <span>
              <span className="voice-number">{i + 1}</span> {c.text}
            </span>
            <div>
              <button
                data-voice-move={`${i + 1}:up`}
                aria-label={`Mover item ${i + 1}, ${c.text}, para cima`}
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                ↑
              </button>
              <button
                data-voice-move={`${i + 1}:down`}
                aria-label={`Mover item ${i + 1}, ${c.text}, para baixo`}
                disabled={i === order.length - 1}
                onClick={() => move(i, 1)}
              >
                ↓
              </button>
            </div>
          </li>
        ))}
      </ol>
      <div role="status" className="challenge-feedback">
        {checked && !correct && (
          <p>
            A sequência ainda não está correta. Pense na Máquina Analítica antes
            da radioatividade, no teorema antes da tese sobre estrelas e no voo
            espacial depois da Foto 51.
          </p>
        )}
      </div>
      <button data-voice-action="check" className="cosmos-btn" onClick={verify}>
        Conferir sequência
      </button>
    </>
  );
}
