import { useState } from "react";
import { Link } from "wouter";
import { completeChallenge, storageWarning } from "@/lib/progress";
export const evidenceOptions = [
  { id: "forma", text: "Forma e organização do corpo", valid: true },
  { id: "espiculas", text: "Formas e medidas das espículas", valid: true },
  {
    id: "comparacao",
    text: "Comparação com descrições de outras espécies",
    valid: true,
  },
  {
    id: "cor",
    text: "Somente a cor da esponja, sem outras evidências",
    valid: false,
  },
];
export function validEvidence(ids: string[]) {
  return (
    ids.length === 3 &&
    new Set(ids).size === 3 &&
    evidenceOptions.filter((e) => e.valid).every((e) => ids.includes(e.id))
  );
}
const labelFields = [
  {
    id: "local",
    name: "Local de coleta",
    values: ["Ponta de Pedras, Goiana, PE", "Local não registrado"],
    correct: 0,
  },
  {
    id: "data",
    name: "Data da coleta do holótipo",
    values: ["30 de outubro de 2014", "7 de junho de 2012"],
    correct: 1,
  },
  {
    id: "colecao",
    name: "Código na coleção",
    values: ["UFPEPOR 1379", "Uma foto sem registro"],
    correct: 0,
  },
];
export default function TaxonomyGame() {
  const [selected, setSelected] = useState<string[]>([]),
    [step, setStep] = useState(0),
    [feedback, setFeedback] = useState(""),
    [label, setLabel] = useState<Record<string, number>>({});
  function verify() {
    if (step === 0) {
      if (!validEvidence(selected)) {
        setFeedback(
          "Escolha as três evidências que permitem comparação. A cor sozinha pode enganar: o etanol muda a aparência.",
        );
        return;
      }
      setStep(1);
      setFeedback("");
    } else if (labelFields.every((f) => label[f.id] === f.correct)) {
      completeChallenge("geral:taxonomia");
      setStep(2);
      setFeedback("");
    } else
      setFeedback(
        "Confira local, data de coleta e código no registro. A publicação de 2014 aconteceu depois da coleta de 2012.",
      );
  }
  if (step === 2)
    return (
      <>
        <h2>Dossiê concluído</h2>
        <p role="status">
          Você reuniu evidências e registrou o exemplar. Conquista registrada{" "}
          {storageWarning() ? "nesta sessão" : "neste navegador"}.
        </p>
        {storageWarning() && <p role="alert">{storageWarning()}</p>}
        <p>
          Na pesquisa real, essa comparação envolve medidas e conhecimento
          especializado. Esta atividade apresenta o método; não substitui a
          identificação científica.
        </p>
        <button
          data-voice-action="replay"
          className="cosmos-btn"
          onClick={() => {
            setSelected([]);
            setLabel({});
            setStep(0);
            setFeedback("");
          }}
        >
          Montar outro dossiê
        </button>
        <p>
          <Link href="/cientistas/helcy-galindo" className="challenge-link">
            Voltar à pesquisa de Helcy →
          </Link>
        </p>
      </>
    );
  return (
    <>
      <h2>Missão taxonomista</h2>
      <p>
        Monte um dossiê inspirado no trabalho de Helcy e sua equipe. Etapa{" "}
        {step + 1} de 2.
      </p>
      {step === 0 ? (
        <>
          <figure className="taxonomy-evidence">
            <img
              src="/helcy/figura5-000.jpg"
              width="2008"
              height="2300"
              alt="A mesma esponja: A no ambiente, B recém-coletada, C em etanol"
            />
            <figcaption>
              Figura 5 · Galindo, Hooper & Pinheiro (2014), Zootaxa. A: no
              ambiente. B: recém-coletada. C: em etanol. Barra: 6 cm. ©
              Magnolia Press.
            </figcaption>
          </figure>
          <p data-voice-question="true">
            Observe a mudança de cor entre A e C. Para identificar a espécie,
            quais <strong>três evidências</strong> devem compor seu dossiê?
          </p>
          <fieldset className="taxonomy-choices">
            <legend>Escolher evidências</legend>
            {evidenceOptions.map((e, position) => (
              <label key={e.id}>
                <input
                  data-voice-choice={position + 1}
                  type="checkbox"
                  checked={selected.includes(e.id)}
                  onChange={() => {
                    setSelected(
                      selected.includes(e.id)
                        ? selected.filter((x) => x !== e.id)
                        : [...selected, e.id],
                    );
                    setFeedback("");
                  }}
                />
                <span className="voice-number">{position + 1}</span> {e.text}
              </label>
            ))}
          </fieldset>
        </>
      ) : (
        <>
          <h3>Prepare a etiqueta do exemplar</h3>
          <p data-voice-question="true">
            Prepare a etiqueta do exemplar. Uma amostra precisa de um registro
            que outras pessoas possam consultar.
          </p>
          <aside className="taxonomy-record">
            <strong>Registro do artigo · holótipo</strong>
            <p>
              Ponta de Pedras, Goiana, Pernambuco. Coleta: 7 de junho de 2012.
              Coleção de Porifera da UFPE: UFPEPOR 1379. Artigo publicado em 30
              de outubro de 2014.
            </p>
            <p>
              Holótipo é o exemplar de referência principal usado na descrição
              de uma espécie.
            </p>
          </aside>
          {labelFields.map((f, fieldIndex) => (
            <fieldset key={f.id} className="taxonomy-choices">
              <legend>{f.name}</legend>
              {f.values.map((value, i) => (
                <label key={value}>
                  <input
                    data-voice-choice={fieldIndex * 2 + i + 1}
                    type="radio"
                    name={f.id}
                    checked={label[f.id] === i}
                    onChange={() => {
                      setLabel({ ...label, [f.id]: i });
                      setFeedback("");
                    }}
                  />
                  <span className="voice-number">{fieldIndex * 2 + i + 1}</span>{" "}
                  {value}
                </label>
              ))}
            </fieldset>
          ))}
        </>
      )}
      <div className="challenge-feedback" role="status">
        {feedback}
      </div>
      <button data-voice-action="check" className="cosmos-btn" onClick={verify}>
        {step === 0 ? "Conferir evidências" : "Concluir dossiê"}
      </button>
      <p className="taxonomy-source">
        <a
          href="https://doi.org/10.11646/zootaxa.3878.6.5"
          target="_blank"
          rel="noopener noreferrer"
        >
          Fonte: artigo de 2014 ↗
        </a>
      </p>
    </>
  );
}
