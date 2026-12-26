import {
  validateTour,
  stageActions,
  type TourPlan,
} from "../../../shared/tours.js";
export type TourState = {
  plan: TourPlan;
  index: number;
  actionIndex: number;
  elapsed: number;
  stageElapsed: number;
  status: "running" | "paused" | "waiting" | "ended";
  reason: string;
  proposalId: string;
  summarized?: boolean;
};
export class TourEngine {
  state: TourState | null = null;
  private busy = false;
  private generation = 0;
  constructor(
    private slugs: string[],
    private execute: (
      action: { action: string; value?: string },
      signal: AbortSignal,
    ) => Promise<boolean>,
    private change: (state: TourState | null) => void,
  ) {}
  private controller = new AbortController();
  restore(raw: string | null) {
    try {
      const s = JSON.parse(raw || "null");
      const plan = validateTour(s?.plan, this.slugs);
      if (
        plan &&
        Number.isInteger(s.index) &&
        s.index >= 0 &&
        s.index < plan.stages.length &&
        Number.isInteger(s.actionIndex) &&
        s.actionIndex >= 0 &&
        s.actionIndex <=
          stageActions(plan.stages[s.index], plan.minutes, this.slugs).length &&
        Number.isFinite(s.elapsed) &&
        s.elapsed >= 0 &&
        Number.isFinite(s.stageElapsed) &&
        s.stageElapsed >= 0 &&
        typeof s.proposalId === "string"
      ) {
        this.state = {
          ...s,
          plan,
          status: s.status === "ended" ? "ended" : "paused",
          reason: "Retomado após recarregar. Continue quando estiver pronto.",
        };
        this.emit();
      }
    } catch {}
  }
  start(plan: TourPlan, proposalId: string) {
    if (!validateTour(plan, this.slugs)) throw new Error("Roteiro inválido");
    this.cancel();
    this.state = {
      plan,
      index: 0,
      actionIndex: 0,
      elapsed: 0,
      stageElapsed: 0,
      status: "running",
      reason: "",
      proposalId,
    };
    this.emit();
  }
  private emit() {
    this.change(this.state ? { ...this.state } : null);
  }
  private cancel() {
    this.generation++;
    this.controller.abort();
    this.controller = new AbortController();
  }
  control(value: string) {
    const s = this.state;
    if (value === "new") {
      this.cancel();
      this.state = null;
      this.emit();
      return;
    }
    if (!s) return;
    if (value === "end") {
      this.cancel();
      s.status = "ended";
      s.reason = "Percurso encerrado";
    } else if (value === "pause") {
      this.cancel();
      s.status = "paused";
      s.reason = "Pausado pelo apresentador";
    } else if (value === "resume") {
      if (s.status === "ended") return;
      if (
        s.status === "waiting" ||
        (s.plan.stages[s.index].kind === "jogos" &&
          s.actionIndex ===
            stageActions(s.plan.stages[s.index], s.plan.minutes, this.slugs)
              .length)
      ) {
        this.advance(1);
        return;
      }
      s.status = "running";
      s.reason = "";
    } else if (["next", "skip", "previous", "repeat"].includes(value)) {
      this.advance(value === "previous" ? -1 : value === "repeat" ? 0 : 1);
      return;
    } else if (value === "summarize") {
      s.summarized = true;
      s.reason =
        "Restante resumido; Helcy, participação e encerramento preservados.";
    }
    this.emit();
  }
  pause(reason: string) {
    if (this.state && ["running", "waiting"].includes(this.state.status)) {
      this.cancel();
      this.state.status = "paused";
      this.state.reason = reason;
      this.emit();
    }
  }
  private advance(delta: number) {
    const s = this.state;
    if (!s) return;
    this.cancel();
    const index = s.index + delta;
    if (index >= s.plan.stages.length) {
      s.status = "ended";
      s.reason = "Percurso concluído";
    } else {
      s.index = Math.max(0, index);
      s.actionIndex = 0;
      s.stageElapsed = 0;
      s.status = "running";
      s.reason = "";
    }
    this.emit();
  }
  async tick(seconds = 1) {
    const s = this.state;
    if (!s) return;
    if (s.status === "waiting") {
      s.elapsed += seconds;
      this.emit();
      return;
    }
    if (s.status !== "running" || this.busy) return;
    s.elapsed += seconds;
    s.stageElapsed += seconds;
    const original = s.plan.stages[s.index],
      stage =
        s.summarized &&
        !["helcy", "jogos", "encerramento"].includes(original.kind)
          ? {
              ...original,
              seconds: Math.max(10, Math.round(original.seconds / 2)),
            }
          : original,
      actions = stageActions(stage, s.plan.minutes, this.slugs);
    // Spread actions across the exposition; use time actually spent on screen.
    const due = Math.floor(
      s.stageElapsed /
        (stage.kind === "jogos"
          ? 5
          : stage.seconds / Math.max(1, actions.length)),
    );
    if (
      s.actionIndex < actions.length &&
      (s.actionIndex === 0 || due >= s.actionIndex)
    ) {
      this.busy = true;
      const generation = this.generation;
      try {
        const ok = await this.execute(
          actions[s.actionIndex],
          this.controller.signal,
        );
        if (generation !== this.generation) return;
        if (!ok) {
          this.pause("A tela não confirmou a ação. Confira e continue.");
          return;
        }
        s.actionIndex++;
      } catch {
        if (generation === this.generation)
          this.pause(
            "Falha ao carregar a etapa. Confira a conexão e continue.",
          );
      } finally {
        this.busy = false;
      }
    }
    if (this.state === s && s.status === "running") {
      if (stage.kind === "jogos" && s.actionIndex === actions.length) {
        s.status = "waiting";
        s.reason =
          "O grupo responde. Diga continua o percurso quando terminar.";
      } else if (
        s.stageElapsed >= stage.seconds &&
        s.actionIndex === actions.length
      )
        this.advance(1);
      this.emit();
    }
  }
  dispose() {
    this.cancel();
  }
}
