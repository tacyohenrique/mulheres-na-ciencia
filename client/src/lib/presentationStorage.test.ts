import { it, expect, vi } from "vitest";
import {
  readPresentation,
  savePresentation,
  removePresentation,
  readSeen,
} from "./presentationStorage";
it("funciona quando sessionStorage é negado", () => {
  vi.stubGlobal("sessionStorage", {
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      throw new Error("SecurityError");
    },
    removeItem() {
      throw new Error("SecurityError");
    },
  });
  expect(readPresentation("missing")).toBeNull();
  savePresentation("test", "yes");
  expect(readPresentation("test")).toBe("yes");
  removePresentation("test");
  expect(readPresentation("test")).toBeNull();
  savePresentation("presentation-seen", "malformed");
  expect(readSeen().size).toBe(0);
  removePresentation("presentation-seen");
  vi.unstubAllGlobals();
});
