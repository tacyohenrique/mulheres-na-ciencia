import type { PresentationCommand } from "./presentation";
let handler:
  | ((command: PresentationCommand, signal: AbortSignal) => Promise<string>)
  | null = null;
export function registerTourHandler(next: typeof handler) {
  handler = next;
  return () => {
    if (handler === next) handler = null;
  };
}
export async function runTourCommand(
  command: PresentationCommand,
  signal: AbortSignal,
) {
  return handler
    ? handler(command, signal)
    : "O controle do percurso ainda não está disponível.";
}
