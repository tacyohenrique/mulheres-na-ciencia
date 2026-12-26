import { contextualHelp } from "../../../shared/tours.js";
import {
  readPresentation,
  readSeen,
  savePresentation,
  removePresentation,
} from "@/lib/presentationStorage";
import { useEffect, useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";
import {
  validCommand,
  parseChannel,
  type PresentationCommand,
} from "@/lib/presentation";
import {
  processedMessage,
  parseReceipt,
  type ExecutionReceipt,
} from "@/lib/presentationReceipt";
import { readVoiceView } from "@/lib/voiceView";
import { executePresentationCommand } from "@/lib/presentationExecutor";
import { scientists } from "@/data/scientists";
export default function PresentationController() {
  const [location, navigate] = useLocation();
  const search = useSearch();
  const [channel, setChannel] = useState(
    () => readPresentation("presentation-channel") ?? "",
  );
  const [input, setInput] = useState(""),
    [status, setStatus] = useState("Desconectado"),
    [open, setOpen] = useState(false);
  const [localActive, setLocalActive] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [executionVersion, setExecutionVersion] = useState(0);
  const selected = useRef<string | null>(
      readPresentation("presentation-selected"),
    ),
    seen = useRef(readSeen());
  const connectedAt = useRef(
    Number(readPresentation("presentation-start") ?? Date.now()),
  );
  const connectionVersion = useRef(0);
  const lastExecution = useRef<ExecutionReceipt | null>(
    parseReceipt(readPresentation("presentation-last-execution")),
  );
  useEffect(
    () => () => {
      connectionVersion.current++;
    },
    [],
  );
  const locationRef = useRef(location);
  locationRef.current = location;
  useEffect(() => {
    const gameScientist = new URLSearchParams(search).get("cientista");
    const slug =
      location === "/comunidade"
        ? "helcy-galindo"
        : location.startsWith("/cientistas/")
          ? location.split("/")[2]
          : location === "/desafios" || location === "/laboratorio"
            ? gameScientist
            : null;
    if (slug && scientists.some((s) => s.slug === slug)) {
      selected.current = slug;
      savePresentation("presentation-selected", slug);
    }
  }, [location, search]);
  async function connect(value: string) {
    const version = ++connectionVersion.current;
    setConnecting(true);
    try {
      let parsed: string;
      if (/^\d{8}$/.test(value.replace(/\s/g, ""))) {
        setStatus("Verificando código…");
        const response = await fetch("/api/presentation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "redeem", code: value }),
        });
        const result = await response.json();
        if (version !== connectionVersion.current) return;
        if (!response.ok)
          throw new Error(
            result.error || "Não foi possível verificar o código.",
          );
        parsed = parseChannel(result.channel);
      } else {
        if (/^[\d\s]*$/.test(value))
          throw new Error("Digite os oito números que a Alexa informou.");
        parsed = parseChannel(value.trim());
      }
      if (parsed === channel) {
        setStatus("Este canal já está conectado.");
        return;
      }
      setStatus("Conectando…");
      const clock = await fetch("/api/presentation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clock: true }),
      });
      const time = await clock.json();
      if (version !== connectionVersion.current) return;
      if (!clock.ok || !Number.isFinite(time.serverTime))
        throw new Error("Não foi possível conectar. Tente novamente.");
      savePresentation("presentation-channel", parsed);
      lastExecution.current = null;
      removePresentation("presentation-last-execution");
      seen.current.clear();
      savePresentation("presentation-seen", "[]");
      connectedAt.current = time.serverTime;
      savePresentation("presentation-start", String(connectedAt.current));
      setChannel(parsed);
      setStatus("Conectando…");
    } catch (e) {
      if (version !== connectionVersion.current) return;
      setStatus(e instanceof Error ? e.message : "Código ou link inválido.");
    } finally {
      if (version === connectionVersion.current) setConnecting(false);
    }
  }
  useEffect(() => {
    if (location === "/apresentacao") {
      const raw = new URLSearchParams(window.location.hash.slice(1)).get(
        "canal",
      );
      if (raw) {
        connect(raw);
        window.history.replaceState(null, "", "/apresentacao");
      }
    }
  }, [location]);
  useEffect(() => {
    const interrupted = new Map<string, string>();
    if (lastExecution.current?.status === "blocked")
      interrupted.set(
        lastExecution.current.id.replace(/:\d+$/, ""),
        lastExecution.current.message,
      );
    async function execute(command: PresentationCommand) {
      if (stopped) return;
      const group = command.id.replace(/:\d+$/, "");
      const interruption = interrupted.get(group);
      if (interruption) {
        lastExecution.current = {
          id: command.id,
          status: "blocked",
          message: interruption,
          completedAt: Date.now(),
        };
        savePresentation(
          "presentation-last-execution",
          JSON.stringify(lastExecution.current),
        );
        setStatus(interruption);
        return;
      }
      window.dispatchEvent(
        new CustomEvent("ciencia-delas-external-command", { detail: command }),
      );
      setLocalActive(true);
      let message = processedMessage(command);
      const outcome: { status: ExecutionReceipt["status"] } = {
        status: "processed",
      };
      const feedback = (text: string) => {
        message = text;
        outcome.status =
          text === "Ação realizada no jogo." ? "processed" : "blocked";
        setStatus(text);
      };
      try {
        await executePresentationCommand(command, {
          navigate,
          locationRef,
          selected,
          signal: controller.signal,
          feedback,
        });
      } catch {
        feedback(
          "Não consegui executar esse comando no navegador. Confira a tela.",
        );
      } finally {
        if (!stopped) {
          if (outcome.status === "blocked") {
            message = ("Sequência interrompida: " + message).slice(0, 300);
            interrupted.set(group, message);
          }
          lastExecution.current = {
            id: command.id,
            status: outcome.status,
            message,
            completedAt: Date.now(),
          };
          savePresentation(
            "presentation-last-execution",
            JSON.stringify(lastExecution.current),
          );
          setStatus(message);
        }
      }
    }
    function local(e: Event) {
      const command = (e as CustomEvent).detail;
      if (validCommand(command)) serial = serial.then(() => execute(command));
    }
    window.addEventListener("ciencia-delas-local-command", local);
    const resetSelection = () => {
      selected.current = null;
    };
    window.addEventListener("ciencia-delas-new-group", resetSelection);
    let serial = Promise.resolve();
    let lastView = "";
    let lastReportedAt = 0;
    let primed = false;
    let stopped = false,
      timer: ReturnType<typeof setTimeout>;
    const controller = new AbortController();
    async function poll() {
      try {
        const response = await fetch("/api/presentation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel }),
          signal: controller.signal,
        });
        if (!response.ok)
          throw new Error(
            response.status === 410
              ? "Link expirado. Peça conectar notebook novamente."
              : "Conexão indisponível. Tentando novamente…",
          );
        const data = await response.json();
        if (
          !Array.isArray(data.commands) ||
          data.commands.some((c: unknown) => !validCommand(c))
        )
          throw new Error("Comando inválido recebido.");
        if (!stopped)
          for (const command of data.commands as PresentationCommand[]) {
            if (!seen.current.has(command.id)) {
              seen.current.add(command.id);
              if ((command.issuedAt ?? 0) >= connectedAt.current)
                await (serial = serial.then(() => execute(command)));
              if (seen.current.size > 60)
                seen.current.delete(seen.current.values().next().value!);
              savePresentation(
                "presentation-seen",
                JSON.stringify([...seen.current]),
              );
            }
          }
        if (!stopped) {
          const tour = (() => {
            try {
              const raw = JSON.parse(
                readPresentation("presentation-tour") || "null",
              );
              return raw
                ? {
                    status: raw.status,
                    index: raw.index,
                    proposalId: raw.proposalId,
                    elapsed: raw.elapsed,
                  }
                : undefined;
            } catch {
              return undefined;
            }
          })();
          const view = {
            tour,
            ...readVoiceView(),
            ...(lastExecution.current
              ? { lastExecution: lastExecution.current }
              : {}),
            page: locationRef.current.split("?")[0],
            selectedScientist:
              readPresentation("presentation-selected") ??
              selected.current ??
              "",
          };
          const reportedView = {
            ...view,
            availableActions: contextualHelp(view),
            scientistHistory: (() => {
              try {
                return JSON.parse(
                  readPresentation("presentation-scientist-history") || "[]",
                );
              } catch {
                return [];
              }
            })(),
          };
          const serialized = JSON.stringify(reportedView);
          if (serialized !== lastView || Date.now() - lastReportedAt > 15000) {
            const report = await fetch("/api/presentation", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "report",
                channel,
                view: reportedView,
              }),
              signal: controller.signal,
            });
            if (report.ok) {
              lastView = serialized;
              lastReportedAt = Date.now();
            }
          }
        }
        if (!primed) {
          primed = true;
          if (!stopped)
            setStatus(
              lastExecution.current?.message ??
                "Conectado. Aguardando comando da Alexa.",
            );
        }
      } catch (e) {
        if (!stopped)
          setStatus(e instanceof Error ? e.message : "Falha de conexão.");
      } finally {
        if (!stopped) timer = setTimeout(poll, 2000);
      }
    }
    if (channel) poll();
    return () => {
      stopped = true;
      controller.abort();
      clearTimeout(timer);
      window.removeEventListener("ciencia-delas-local-command", local);
      window.removeEventListener("ciencia-delas-new-group", resetSelection);
    };
  }, [channel, navigate, executionVersion]);
  const controls = location === "/apresentacao" || open;
  if (!channel && !localActive && !controls) return null;
  return (
    <aside
      className={
        "presentation-controller " +
        (controls
          ? "expanded" +
            (location !== "/apresentacao" ? " presentation-overlay" : "")
          : "")
      }
      aria-label="Controle da apresentação"
    >
      {controls ? (
        <>
          {location === "/apresentacao" ? (
            <h1>Apresentação com Alexa</h1>
          ) : (
            <h2>Controles da apresentação</h2>
          )}
          <p>
            Diga “Alexa, abrir projeto ciência delas” e depois “conectar
            notebook”. Digite o código de oito números aqui. O código vale dez
            minutos; a apresentação fica conectada por oito horas.
          </p>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              connect(input);
            }}
          >
            <label>
              Código da Alexa ou link de conexão
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                autoComplete="off"
                placeholder="1234 5678"
                aria-describedby="presentation-status"
              />
            </label>
            <button type="submit" disabled={connecting}>
              {connecting ? "Conectando…" : "Conectar"}
            </button>
          </form>
          <p id="presentation-status" role="status">
            {status}
          </p>
          <p>Teste os comandos sem Alexa:</p>
          <div className="presentation-buttons">
            {[
              { action: "page", value: "universo", label: "Universo" },
              {
                action: "scientist",
                value: "helcy-galindo",
                label: "Mostrar Helcy",
              },
              { action: "research", label: "Abrir pesquisa" },
              { action: "game", value: "memoria", label: "Memória" },
              {
                action: "game",
                value: "identidade",
                label: "Quem é a cientista",
              },
              { action: "game", value: "cronologia", label: "Antes ou depois" },
              { action: "game", value: "taxonomia", label: "Taxonomia" },
              { action: "flip", value: "1", label: "Virar carta 1" },
              { action: "flip-two", value: "2,3", label: "Virar cartas 2 e 3" },
              { action: "answer", value: "1", label: "Responder 1" },
              { action: "next", label: "Próxima etapa / conferir par" },
              { action: "check", label: "Conferir jogo" },
              { action: "replay", label: "Reiniciar jogo" },
              { action: "scroll", value: "next", label: "Descer" },
              { action: "page", value: "timeline", label: "Linha do tempo" },
              {
                action: "timeline",
                value: "next",
                label: "Próximo acontecimento",
              },
            ].map((c) => (
              <button
                key={c.label}
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent("ciencia-delas-local-command", {
                      detail: { ...c, id: crypto.randomUUID() },
                    }),
                  )
                }
              >
                {c.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              window.dispatchEvent(new Event("ciencia-delas-disconnect"));
              connectionVersion.current++;
              setExecutionVersion((n) => n + 1);
              setConnecting(false);
              removePresentation("presentation-timeline");
              removePresentation("presentation-channel");
              removePresentation("presentation-last-execution");
              lastExecution.current = null;
              removePresentation("presentation-selected");
              selected.current = null;
              setLocalActive(false);
              setChannel("");
              setStatus("Desconectado");
            }}
          >
            Desconectar Alexa
          </button>
          {location !== "/apresentacao" && (
            <button onClick={() => setOpen(false)}>Fechar controles</button>
          )}
          <a href="/">Voltar ao site</a>
        </>
      ) : (
        <>
          <span role="status">{status}</span>
          <button onClick={() => setOpen(true)}>Controles Alexa</button>
        </>
      )}
    </aside>
  );
}
