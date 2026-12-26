import { readFile, writeFile, mkdir } from "node:fs/promises";
import { interpretGemini } from "../api/_lib/gemini.js";
const env = await readFile(new URL("../.env.local", import.meta.url), "utf8");
for (const name of ["GEMINI_API_KEY", "GEMINI_MODEL"])
  process.env[name] ||= env
    .match(new RegExp("^" + name + "=(.+)$", "m"))?.[1]
    ?.trim();
const cases = JSON.parse(
  await readFile(new URL("./gemini-corpus.json", import.meta.url), "utf8"),
);
const start = Number(process.argv[2] || 0),
  end = Math.min(Number(process.argv[3] || cases.length), cases.length);
const output = new URL("../tmp/gemini-corpus-results.json", import.meta.url);
await mkdir(new URL("../tmp/", import.meta.url), { recursive: true });
const saved = JSON.parse(await readFile(output, "utf8").catch(() => "[]"));
if (saved.length + (end - start) > 30)
  throw new Error("Limite de30 chamadas da implementação.");
for (let i = start; i < end; i++) {
  const test = cases[i];
  let result;
  const began = Date.now();
  try {
    result = await interpretGemini(test.text, test.view);
  } catch (e) {
    result = {
      status: "error",
      reason: /^provider-\d+$|^invalid-output$/.test(e.message)
        ? e.message
        : "timeout-or-network",
    };
  }
  const pass =
    result.status === test.status &&
    (test.status !== "ok" ||
      [test.expected, ...(test.alternatives || [])].some(
        (expected) =>
          JSON.stringify(result.commands) === JSON.stringify(expected),
      ));
  saved.push({ case: i, pass, durationMs: Date.now() - began, result });
  await writeFile(output, JSON.stringify(saved, null, 2), { mode: 0o600 });
  console.log(JSON.stringify({ case: i, pass, ...result }));
  // Stay below the free project's RPM allocation; this is not a retry.
  if (i + 1 < end) await new Promise((resolve) => setTimeout(resolve, 5100));
}
