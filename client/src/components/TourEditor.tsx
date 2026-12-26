import { scientists } from "@/data/scientists";
import {
  presetTour,
  stageCatalog,
  games,
  sections,
  type TourPlan,
} from "../../../shared/tours.js";
export default function TourEditor({
  draft,
  change,
}: {
  draft: TourPlan;
  change: (plan: TourPlan) => void;
}) {
  return (
    <>
      {" "}
      <div className="tour-controls">
        {[5, 8, 10].map((n) => (
          <button key={n} onClick={() => change(presetTour(n))}>
            {n} minutos
          </button>
        ))}
      </div>
      <label>
        Tempo previsto (5–30 minutos)
        <input
          type="number"
          min={5}
          max={30}
          value={draft.minutes}
          onChange={(e) =>
            change({ ...draft, minutes: Number(e.target.value) })
          }
        />
      </label>
      <ol>
        {draft.stages.map((s, i) => (
          <li key={i}>
            <label>
              Etapa {i + 1}
              <select
                value={s.kind}
                onChange={(e) => {
                  const stages = [...draft.stages];
                  stages[i] = {
                    kind: e.target.value,
                    seconds: s.seconds,
                    ...(e.target.value === "historia"
                      ? { scientist: "rosalind-franklin" }
                      : {}),
                    ...(e.target.value === "jogos"
                      ? { game: "identidade" }
                      : {}),
                  };
                  change({ ...draft, stages });
                }}
              >
                {Object.entries(stageCatalog).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Segundos
              <input
                type="number"
                min={10}
                max={600}
                value={s.seconds}
                onChange={(e) => {
                  const stages = [...draft.stages];
                  stages[i] = { ...s, seconds: Number(e.target.value) };
                  change({ ...draft, stages });
                }}
              />
            </label>
            {s.kind === "historia" && (
              <>
                <label>
                  Cientista
                  <select
                    value={s.scientist}
                    onChange={(e) => {
                      const stages = [...draft.stages];
                      stages[i] = { ...s, scientist: e.target.value };
                      change({ ...draft, stages });
                    }}
                  >
                    {scientists.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Seção
                  <select
                    value={s.section || "descoberta"}
                    onChange={(e) => {
                      const stages = [...draft.stages];
                      stages[i] = { ...s, section: e.target.value };
                      change({ ...draft, stages });
                    }}
                  >
                    {sections.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            {s.kind === "jogos" && (
              <label>
                Jogo
                <select
                  value={s.game}
                  onChange={(e) => {
                    const stages = [...draft.stages];
                    stages[i] = { ...s, game: e.target.value };
                    change({ ...draft, stages });
                  }}
                >
                  {games.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                  {scientists.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      Desafio de {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="tour-controls">
              <button
                disabled={i === 0}
                onClick={() => {
                  const stages = [...draft.stages];
                  [stages[i - 1], stages[i]] = [stages[i], stages[i - 1]];
                  change({ ...draft, stages });
                }}
              >
                Subir
              </button>
              <button
                disabled={i === draft.stages.length - 1}
                onClick={() => {
                  const stages = [...draft.stages];
                  [stages[i + 1], stages[i]] = [stages[i], stages[i + 1]];
                  change({ ...draft, stages });
                }}
              >
                Descer
              </button>
              <button
                disabled={draft.stages.length === 1}
                onClick={() =>
                  change({
                    ...draft,
                    stages: draft.stages.filter((_, index) => index !== i),
                  })
                }
              >
                Remover etapa
              </button>
            </div>
          </li>
        ))}
      </ol>
      <button
        disabled={draft.stages.length >= 24}
        onClick={() =>
          change({
            ...draft,
            stages: [...draft.stages, { kind: "acervo", seconds: 30 }],
          })
        }
      >
        Adicionar etapa
      </button>
      <p>
        Total das etapas: {draft.stages.reduce((sum, s) => sum + s.seconds, 0)}s
        / {draft.minutes * 60}s
      </p>
    </>
  );
}
