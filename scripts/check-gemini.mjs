import { readFile, mkdir, writeFile } from "node:fs/promises";

// Server-side diagnostic only. Never expose this key through VITE_* variables.
const envPath = new URL("../.env.local", import.meta.url);
const env = await readFile(envPath, "utf8").catch(() => "");
const key =
  process.env.GEMINI_API_KEY ||
  env
    .match(/^GEMINI_API_KEY=(.+)$/m)?.[1]
    ?.trim()
    .replace(/^['"]|['"]$/g, "");
if (!key) throw new Error("Configure GEMINI_API_KEY em .env.local.");
const base = "https://generativelanguage.googleapis.com/v1beta/";
const scrub = (value) =>
  String(value)
    .replaceAll(key, "[REDACTED]")
    .replace(/AIza[\w-]+/g, "[REDACTED]");
async function request(path, body) {
  const response = await fetch(base + path, {
    method: body ? "POST" : "GET",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(20000),
  });
  const data = await response.json();
  return { status: response.status, data };
}
const models = [];
let token;
do {
  const result = await request(
    "models?pageSize=100" +
      (token ? "&pageToken=" + encodeURIComponent(token) : ""),
  );
  if (result.status !== 200)
    throw new Error(scrub(JSON.stringify(result.data.error)));
  models.push(...(result.data.models || []));
  token = result.data.nextPageToken;
} while (token);
const candidates = models.filter((m) =>
  m.supportedGenerationMethods?.includes("generateContent"),
);
console.log(
  "Modelos listados com generateContent (listagem não garante cota disponível):",
);
for (const m of candidates) console.log("- " + m.name);
const report = {
  checkedAt: new Date().toISOString(),
  models: candidates.map((m) => ({ name: m.name, displayName: m.displayName })),
  probes: [],
};
// Explicit probes only: no quota exhaustion loops and no automatic retries.
for (const arg of process.argv.slice(2)) {
  if (!/^gemini-[a-z0-9.-]+$/.test(arg))
    throw new Error("Nome de modelo inválido.");
  const result = await request("models/" + arg + ":generateContent", {
    contents: [{ parts: [{ text: "Responda apenas OK." }] }],
    generationConfig: { maxOutputTokens: 64, temperature: 0 },
  });
  const probe = {
    model: arg,
    status: result.status,
    ...(result.status === 200
      ? {
          response: result.data.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join(""),
          usage: result.data.usageMetadata,
        }
      : { error: JSON.parse(scrub(JSON.stringify(result.data.error || {}))) }),
  };
  report.probes.push(probe);
  console.log(JSON.stringify(probe, null, 2));
}
const dir = new URL("../tmp/", import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(
  new URL("gemini-access-report.json", dir),
  JSON.stringify(report, null, 2),
  { mode: 0o600 },
);
console.log(
  "Relatório: tmp/gemini-access-report.json. Cota diária exata: confira AI Studio → Rate limits.",
);
