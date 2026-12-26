import VoiceGameHelp from "./VoiceGameHelp";
import { useState, useMemo } from "react";
import { Link } from "wouter";
import { challenges } from "@/data/challenges";
import { scientists } from "@/data/scientists";
import { completeChallenge, storageWarning } from "@/lib/progress";
const stages = ["pistas", "investigar", "aplicar"] as const;
export default function ChallengePlayer({ slug }: { slug: string }) {
  const data = challenges.find((c) => c.slug === slug)!;
  const scientist = scientists.find((s) => s.slug === slug)!;
  const [stage, setStage] = useState(0),
    [revealed, setRevealed] = useState(1),
    [selected, setSelected] = useState<number | null>(null),
    [solved, setSolved] = useState(false),
    [finished, setFinished] = useState(false);
  const candidates = [
    scientist,
    ...scientists.filter((s) => s.slug !== slug).slice(0, 3),
  ].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const options =
    stage === 0
      ? candidates.map((s) => s.name)
      : stage === 1
        ? data.options
        : data.applicationOptions;
  const order = useMemo(() => {
    const shuffled = options.map((_, i) => i);
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, [slug, stage]);
  const correct =
    stage === 0
      ? candidates.findIndex((s) => s.slug === slug)
      : stage === 1
        ? data.correct
        : data.applicationCorrect;
  const explanation =
    stage === 0
      ? `${scientist.name}: ${data.clues.join(" ")}`
      : stage === 1
        ? data.explanation
        : data.applicationExplanation;
  function choose(i: number) {
    setSelected(i);
    if (i === correct) {
      setSolved(true);
      completeChallenge(`${slug}:${stages[stage]}`);
    }
  }
  function next() {
    if (stage === 2) {
      setFinished(true);
      return;
    }
    setStage(stage + 1);
    setSelected(null);
    setSolved(false);
  }
  function replay() {
    setStage(0);
    setSelected(null);
    setSolved(false);
    setRevealed(1);
    setFinished(false);
  }
  return (
    <section
      className="challenge-sheet"
      data-voice-game={slug}
      aria-label={`Desafio de ${scientist.name}`}
    >
      <p className="challenge-eyebrow">
        {scientist.fieldCategory} · {data.title}
      </p>
      {!finished && (
        <button
          className="challenge-link"
          data-voice-action="replay"
          onClick={replay}
        >
          Reiniciar partida
        </button>
      )}
      {finished ? (
        <>
          <h2>Investigação concluída</h2>
          <p>
            Você conectou pistas, evidências e uma aplicação do trabalho de{" "}
            {scientist.name}.
          </p>
          <p role="status">
            As três conquistas deste desafio estão registradas
            {storageWarning() ? " nesta sessão" : " neste navegador"}.
          </p>
          <div className="challenge-actions">
            <button
              data-voice-action="replay"
              onClick={replay}
              className="cosmos-btn"
            >
              Jogar novamente
            </button>
            <Link href={`/cientistas/${slug}`} className="challenge-link">
              Conhecer a cientista →
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className="challenge-steps" aria-label="Etapas">
            <span className={stage === 0 ? "current" : ""}>Pistas</span>
            <span className={stage === 1 ? "current" : ""}>Investigar</span>
            <span className={stage === 2 ? "current" : ""}>Aplicar</span>
          </div>
          <h2>
            {stage === 0
              ? "Quem sou eu?"
              : stage === 1
                ? data.question
                : data.application}
          </h2>
          {stage === 0 && (
            <>
              <ol className="clue-list">
                {data.clues.slice(0, revealed).map((t) => (
                  <li key={t}>{t}</li>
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
            </>
          )}
          <div className="challenge-options">
            {order.map((i, position) => (
              <button
                data-voice-choice={position + 1}
                key={options[i]}
                disabled={solved}
                onClick={() => choose(i)}
                className={
                  selected === i
                    ? solved
                      ? "answer-correct"
                      : "answer-wrong"
                    : ""
                }
              >
                <span className="voice-number">{position + 1}</span>{" "}
                {options[i]}
                {selected === i && (
                  <span>{solved ? " ✓" : " — tente novamente"}</span>
                )}
              </button>
            ))}
          </div>
          <div className="challenge-feedback" role="status" aria-live="polite">
            {selected !== null &&
              (solved ? (
                <>
                  <strong>Correto.</strong>
                  <p>{explanation}</p>
                </>
              ) : (
                <>
                  <strong>Ainda não.</strong>
                  <p>
                    {stage === 0
                      ? "Confira as pistas e escolha outra cientista."
                      : explanation}
                  </p>
                </>
              ))}
          </div>
          {solved && (
            <button
              data-voice-action="next"
              className="cosmos-btn"
              onClick={next}
            >
              {stage === 2 ? "Concluir investigação" : "Próxima etapa"}
            </button>
          )}
        </>
      )}
      {storageWarning() && <p role="alert">{storageWarning()}</p>}
      <VoiceGameHelp mode={"individual"} />
    </section>
  );
}
