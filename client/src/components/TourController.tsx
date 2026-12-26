import TourEditor from "./TourEditor";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { scientists } from "@/data/scientists";
import { TourEngine, type TourState } from "@/lib/tourEngine";
import { executePresentationCommand } from "@/lib/presentationExecutor";
import { registerTourHandler } from "@/lib/tourBridge";
import {
  readPresentation,
  savePresentation,
  removePresentation,
} from "@/lib/presentationStorage";
import { readVoiceView } from "@/lib/voiceView";
import {
  presetTour,
  validateTour,
  stageCatalog,
  contextualHelp,
  type TourPlan,
} from "../../../shared/tours.js";
import type { PresentationCommand } from "@/lib/presentation";
const slugs = scientists.map((s) => s.slug);
const labels: Record<string, string> = {
  pause: "Pausar",
  resume: "Continuar",
  next: "Próxima",
  previous: "Anterior",
  skip: "Pular",
  repeat: "Repetir",
  end: "Encerrar",
  summarize: "Resumir restante",
  new: "Outra apresentação",
};
export default function TourController() {
  const [location, navigate] = useLocation();
  const route = useRef(location);
  route.current = location;
  const selected = useRef<string | null>(null);
  const [state, setState] = useState<TourState | null>(null),
    [draft, setDraft] = useState<TourPlan>(presetTour(8)),
    [proposal, setProposal] = useState(""),
    [open, setOpen] = useState(false),
    [message, setMessage] = useState(""),
    [exhibition, setExhibition] = useState(false);
  const expectedRoute = useRef(""),
    engine = useRef<TourEngine | null>(null),
    proposalRef = useRef("");
  proposalRef.current = proposal;
  const [help, setHelp] = useState<string[]>([]);
  const [moreControls, setMoreControls] = useState(false);
  useEffect(() => {
    const runtime = new TourEngine(
      slugs,
      async (action, signal) => {
        const command = {
          ...action,
          id: crypto.randomUUID(),
        } as PresentationCommand;
        let ok = true;
        await executePresentationCommand(command, {
          navigate: (path) => {
            expectedRoute.current = path.split("?")[0];
            navigate(path);
          },
          locationRef: route,
          selected,
          signal,
          feedback: (text) => {
            if (text !== "Ação realizada no jogo.") {
              ok = false;
              setMessage(text);
            }
          },
        });
        return ok;
      },
      (next) => {
        setState(next);
        if (next) savePresentation("presentation-tour", JSON.stringify(next));
        else removePresentation("presentation-tour");
        window.dispatchEvent(
          new CustomEvent("ciencia-delas-tour-state", { detail: next }),
        );
      },
    );
    engine.current = runtime;
    runtime.restore(readPresentation("presentation-tour"));
    const timer = setInterval(() => {
      if (!document.hidden) void runtime.tick();
    }, 1000);
    const hidden = () => {
      if (document.hidden)
        runtime.pause("Aba oculta. Continue quando retornar.");
    };
    const interruption = (e: Event) => {
      const c = (e as CustomEvent).detail;
      if (
        runtime.state?.status === "waiting" &&
        [
          "answer",
          "answer-name",
          "flip",
          "flip-two",
          "move",
          "hint",
          "next",
          "check",
          "replay",
        ].includes(c?.action)
      )
        return;
      if (
        c?.action &&
        !c.action.startsWith("tour-") &&
        c.action !== "context-help"
      )
        runtime.pause(
          "Comando fora do roteiro. Continue quando estiver pronto.",
        );
    };
    const manual = (e: Event) => {
      if (
        runtime.state?.status === "waiting" &&
        (e.target as Element)?.closest?.("[data-voice-game]")
      )
        return;
      if (
        (e.target as Element)?.closest?.(
          "[data-tour-panel], .presentation-controller",
        )
      )
        return;
      runtime.pause("Interação manual. Continue quando estiver pronto.");
    };
    const newGroup = () => {
      selected.current = null;
      removePresentation("presentation-selected");
      removePresentation("presentation-scientist-history");
      removePresentation("presentation-timeline");
    };
    window.addEventListener("ciencia-delas-new-group", newGroup);
    const disconnect = () => {
      runtime.control("end");
    };
    document.addEventListener("visibilitychange", hidden);
    document.addEventListener("pointerdown", manual);
    document.addEventListener("keydown", manual);
    window.addEventListener("ciencia-delas-external-command", interruption);
    window.addEventListener("ciencia-delas-disconnect", disconnect);
    const off = registerTourHandler(async (c, signal) => {
      if (c.action === "context-help") {
        const examples = contextualHelp({
          ...readVoiceView(),
          page: route.current,
          selectedScientist: readPresentation("presentation-selected") || "",
          tour: runtime.state || undefined,
        });
        setHelp(examples);
        setOpen(true);
        return "Ação realizada no jogo.";
      }
      if (c.action === "tour-preview") {
        try {
          let plan: TourPlan;
          if (c.value?.startsWith("preset:"))
            plan = presetTour(Number(c.value.split(":")[1]));
          else {
            const response = await fetch("/api/presentation", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              signal,
              body: JSON.stringify({
                action: "get-tour",
                channel: readPresentation("presentation-channel"),
                proposalId: c.value,
              }),
            });
            const result = await response.json();
            const validated = validateTour(result.plan, slugs);
            if (!response.ok || !validated) throw new Error();
            plan = validated;
          }
          if (signal.aborted) return "Apresentação desconectada.";
          setDraft(plan);
          setProposal(c.value?.startsWith("preset:") ? "" : c.value || "");
          setOpen(true);
          runtime.pause("Prévia de novo roteiro. Confirme para iniciar.");
          return "Ação realizada no jogo.";
        } catch {
          return "Não foi possível carregar a proposta do percurso.";
        }
      }
      if (c.value?.startsWith("start:")) {
        if (c.value.slice(6) !== proposalRef.current)
          return "Essa confirmação não corresponde à prévia atual.";
        const response = await fetch("/api/presentation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
          body: JSON.stringify({
            action: "get-tour",
            channel: readPresentation("presentation-channel"),
            proposalId: proposalRef.current,
          }),
        });
        const data = await response.json();
        const plan = validateTour(data.plan, slugs);
        if (!response.ok || !plan)
          return "A proposta expirou. Monte o percurso novamente.";
        if (signal.aborted) return "Apresentação desconectada.";
        runtime.start(plan, proposalRef.current);
        setOpen(false);
        return "Ação realizada no jogo.";
      }
      if (c.value === "new") {
        window.dispatchEvent(new Event("ciencia-delas-new-group"));
        navigate("/universo");
      }
      if (!runtime.state && c.value !== "new")
        return "Nenhum percurso está ativo. Monte e confirme uma prévia primeiro.";
      runtime.control(c.value || "");
      return "Ação realizada no jogo.";
    });
    return () => {
      clearInterval(timer);
      window.removeEventListener("ciencia-delas-new-group", newGroup);
      runtime.dispose();
      off();
      document.removeEventListener("visibilitychange", hidden);
      document.removeEventListener("pointerdown", manual);
      document.removeEventListener("keydown", manual);
      window.removeEventListener(
        "ciencia-delas-external-command",
        interruption,
      );
      window.removeEventListener("ciencia-delas-disconnect", disconnect);
    };
  }, [navigate]);
  useEffect(() => {
    if (expectedRoute.current === location.split("?")[0]) {
      expectedRoute.current = "";
      return;
    }
    if (engine.current?.state?.status === "running")
      engine.current.pause("Navegação manual. Continue quando estiver pronto.");
  }, [location]);
  useEffect(() => {
    document.body.classList.toggle("exhibition-mode", exhibition);
    return () => document.body.classList.remove("exhibition-mode");
  }, [exhibition]);
  async function save() {
    const valid = validateTour(draft, slugs);
    if (!valid) {
      setMessage(
        "A soma das etapas precisa corresponder ao tempo escolhido (5–30 minutos).",
      );
      return;
    }
    const channel = readPresentation("presentation-channel");
    if (!channel) {
      setProposal(crypto.randomUUID());
      setMessage("Prévia pronta para começar neste navegador, sem Alexa.");
      return;
    }
    try {
      const response = await fetch("/api/presentation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save-tour", channel, plan: valid }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setProposal(data.proposalId);
      setMessage("Prévia salva. Confirme para começar.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Não foi possível salvar.");
    }
  }
  function change(plan: TourPlan) {
    setDraft(plan);
    setProposal("");
    setMessage("Confira e salve a nova prévia.");
  }
  const stage = state?.plan.stages[state.index];
  const visible = open || location === "/apresentacao";
  if (!visible && !state)
    return (
      <button className="tour-launch" onClick={() => setOpen(true)}>
        Percursos
      </button>
    );
  return (
    <aside
      data-tour-panel
      className={
        "tour-panel " +
        (visible ? "tour-expanded" : "") +
        (location === "/apresentacao" ? " tour-settings-page" : "")
      }
      aria-label="Percurso guiado"
    >
      {state && (
        <>
          <strong>{stageCatalog[stage!.kind]?.title}</strong>
          <p role="status">
            {
              {
                running: "Apresentando",
                paused: "Pausado",
                waiting: "Aguardando participação",
                ended: "Encerrado",
              }[state.status]
            }{" "}
            · etapa {state.index + 1}/{state.plan.stages.length} ·{" "}
            {Math.floor(state.elapsed / 60)}:
            {String(Math.floor(state.elapsed % 60)).padStart(2, "0")} /{" "}
            {state.plan.minutes} min
          </p>
          {state.reason && <p>{state.reason}</p>}
          {state.elapsed > state.plan.minutes * 60 && (
            <p>Tempo previsto ultrapassado. Você pode resumir o restante.</p>
          )}
          <details>
            <summary>Notas para a equipe · {stage!.seconds}s</summary>
            <ul>
              {stageCatalog[stage!.kind]?.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </details>
          <div className="tour-controls">
            {Object.entries(labels)
              .filter(
                ([value]) =>
                  visible ||
                  moreControls ||
                  ["pause", "resume", "next"].includes(value),
              )
              .map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => {
                    if (value === "new") {
                      window.dispatchEvent(
                        new Event("ciencia-delas-new-group"),
                      );
                      navigate("/universo");
                    }
                    engine.current?.control(value);
                  }}
                >
                  {label}
                </button>
              ))}
          </div>
        </>
      )}
      {!visible && (
        <button onClick={() => setMoreControls(!moreControls)}>
          {moreControls ? "Menos controles" : "Mais controles"}
        </button>
      )}
      {location !== "/apresentacao" && (
        <button onClick={() => setOpen(!open)}>
          {visible ? "Recolher percurso" : "Editar / ajuda"}
        </button>
      )}
      {visible && (
        <>
          <h2>Percurso da apresentação</h2>
          <a href="/guia.html" target="_blank" rel="noreferrer">
            Guia e comandos para a equipe
          </a>
          <p>A equipe explica. O site acompanha; os jogos esperam o grupo.</p>
          <TourEditor draft={draft} change={change} />
          <button onClick={() => void save()}>Salvar prévia</button>
          <button
            disabled={!proposal}
            onClick={() => {
              engine.current?.start(draft, proposal);
              setOpen(false);
            }}
          >
            Confirmar e começar
          </button>
          <p role="status">{message}</p>
          <button onClick={() => setExhibition(!exhibition)}>
            {exhibition ? "Sair do modo exposição" : "Modo exposição"}
          </button>
          <button
            onClick={() => {
              void document.documentElement
                .requestFullscreen?.()
                .catch(() =>
                  setMessage("Use F11 ou a opção de tela cheia do navegador."),
                );
            }}
          >
            Tela cheia
          </button>
          <button
            onClick={() =>
              setHelp(
                contextualHelp({
                  ...readVoiceView(),
                  page: location,
                  selectedScientist:
                    readPresentation("presentation-selected") || "",
                  tour: state || undefined,
                }),
              )
            }
          >
            O que posso fazer aqui?
          </button>
          {help.length > 0 && (
            <ul>
              {help.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </aside>
  );
}
