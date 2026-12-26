import { expect, it } from "vitest";
import {
  parseReceipt,
  processedMessage,
  commandPath,
} from "./presentationReceipt";
it("recupera recibo sem campos extras e ignora armazenamento inválido", () => {
  const saved = {
    id: "req:0",
    status: "blocked",
    message: "Controle bloqueado.",
    completedAt: 123,
  };
  expect(parseReceipt(JSON.stringify({ ...saved, hidden: "ignored" }))).toEqual(
    saved,
  );
  for (const raw of [
    "not-json",
    "{}",
    JSON.stringify({ ...saved, status: "unknown" }),
    JSON.stringify({ ...saved, id: "x".repeat(101) }),
  ])
    expect(parseReceipt(raw)).toBeNull();
});
it("mensagens legíveis e rotas conferíveis", () => {
  expect(
    processedMessage({ id: "1", action: "research", value: "helcy-galindo" }),
  ).toContain("Helcy Galindo");
  expect(
    commandPath({ id: "1", action: "research", value: "helcy-galindo" }),
  ).toBe("/cientistas/helcy-galindo");
  expect(
    processedMessage({ id: "2", action: "game", value: "memoria" }),
  ).toContain("Memória das descobertas");
});
