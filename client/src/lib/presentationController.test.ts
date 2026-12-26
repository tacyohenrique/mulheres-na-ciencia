// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { createElement } from "react";
import { removePresentation } from "@/lib/presentationStorage";
import PresentationController from "@/components/PresentationController";
const routing = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock("wouter", () => ({
  useLocation: () => ["/apresentacao", routing.navigate],
  useSearch: () => "",
}));
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  [
    "presentation-channel",
    "presentation-selected",
    "presentation-start",
    "presentation-seen",
    "presentation-last-execution",
  ].forEach(removePresentation);
  document.querySelectorAll("[data-test-game]").forEach((e) => e.remove());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it("desconectar cancela a fila local mesmo sem canal remoto", async () => {
  render(createElement(PresentationController));
  const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
  act(() => {
    window.dispatchEvent(
      new CustomEvent("ciencia-delas-local-command", {
        detail: { id: "waiting", action: "section", value: "fontes" },
      }),
    );
    window.dispatchEvent(
      new CustomEvent("ciencia-delas-local-command", {
        detail: { id: "cancelled", action: "back" },
      }),
    );
  });
  await act(async () => {
    await Promise.resolve();
  });
  fireEvent.click(screen.getByRole("button", { name: "Desconectar Alexa" }));
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 100));
  });
  expect(back).not.toHaveBeenCalled();
  expect(screen.getByRole("status").textContent).toBe("Desconectado");
});

it.each([false, true])(
  "reporta controle processado/bloqueado sem falsear sucesso (%s)",
  async (blocked) => {
    const now = Date.now();
    sessionStorage.setItem("presentation-channel", "test-channel");
    sessionStorage.setItem("presentation-start", String(now - 1000));
    const root = document.createElement("div");
    root.dataset.voiceGame = "memoria";
    root.dataset.testGame = "true";
    const button = document.createElement("button");
    button.dataset.voiceCard = "1";
    button.disabled = blocked;
    root.append(button);
    document.body.append(root);
    const reports: any[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url, opts) => {
        const body = JSON.parse(opts.body);
        if (body.action === "report") {
          reports.push(body.view);
          return new Response(JSON.stringify({ ok: true }));
        }
        return new Response(
          JSON.stringify({
            commands: [
              { id: "req:0", issuedAt: now, action: "flip", value: "1" },
            ],
          }),
        );
      }),
    );
    render(createElement(PresentationController));
    await waitFor(() => expect(reports.length).toBeGreaterThan(0));
    expect(reports[0].lastExecution.status).toBe(
      blocked ? "blocked" : "processed",
    );
    expect(reports[0].lastExecution.id).toBe("req:0");
    expect(reports[0].lastExecution.message).toContain(
      blocked ? "bloqueado" : "realizada",
    );
    expect(reports[0].page).toBe("/apresentacao");
  },
);

it("uma ação bloqueada interrompe as demais do mesmo pedido", async () => {
  const now = Date.now();
  sessionStorage.setItem("presentation-channel", "test-channel");
  sessionStorage.setItem("presentation-start", String(now - 1000));
  const root = document.createElement("div");
  root.dataset.voiceGame = "memoria";
  root.dataset.testGame = "true";
  const first = document.createElement("button");
  first.dataset.voiceCard = "1";
  first.disabled = true;
  const second = document.createElement("button");
  second.dataset.voiceCard = "2";
  const clicked = vi.fn();
  second.addEventListener("click", clicked);
  root.append(first, second);
  document.body.append(root);
  const reports: any[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url, opts) => {
      const body = JSON.parse(opts.body);
      if (body.action === "report") {
        reports.push(body.view);
        return new Response(JSON.stringify({ ok: true }));
      }
      return new Response(
        JSON.stringify({
          commands: [
            { id: "req:0", issuedAt: now, action: "flip", value: "1" },
            { id: "req:1", issuedAt: now, action: "flip", value: "2" },
          ],
        }),
      );
    }),
  );
  render(createElement(PresentationController));
  await waitFor(() => expect(reports.length).toBeGreaterThan(0));
  expect(clicked).not.toHaveBeenCalled();
  expect(reports[0].lastExecution.id).toBe("req:1");
  expect(reports[0].lastExecution.status).toBe("blocked");
});

it("F5 recupera a mensagem da confirmação sem repetir comando", async () => {
  sessionStorage.setItem("presentation-channel", "test-channel");
  sessionStorage.setItem(
    "presentation-last-execution",
    JSON.stringify({
      id: "req:0",
      status: "processed",
      message: "Jogo aberto: Memória.",
      completedAt: Date.now(),
    }),
  );
  sessionStorage.setItem("presentation-seen", JSON.stringify(["req:0"]));
  const reports: any[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url, opts) => {
      const body = JSON.parse(opts.body);
      if (body.action === "report") {
        reports.push(body.view);
        return new Response(JSON.stringify({ ok: true }));
      }
      return new Response(
        JSON.stringify({
          commands: [
            { id: "req:0", action: "flip", value: "1", issuedAt: Date.now() },
          ],
        }),
      );
    }),
  );
  render(createElement(PresentationController));
  await waitFor(() =>
    expect(screen.getByRole("status").textContent).toBe(
      "Jogo aberto: Memória.",
    ),
  );
  expect(reports[0].lastExecution.id).toBe("req:0");
});
