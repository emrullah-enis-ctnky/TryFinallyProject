/**
 * TC-AI-01..02 — Integrationstest: Längengrenzen und Anfragelimit des KI-Assistenten (UC-4, Schritt 3)
 * Läuft gegen den lokalen Server und braucht KEINEN Gemini-Schlüssel: die Prüfungen passieren
 * auf dem Server, bevor der KI-Dienst gefragt wird.
 *   BASE_URL=http://localhost:3000 npx tsx --test tests/api/ai-limits.test.ts
 */
import assert from "node:assert/strict";
import test from "node:test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
let cookie = "";

async function login(): Promise<string> {
  const csrfRes = await fetch(`${BASE}/api/auth/csrf`);
  const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };
  const csrfCookie = csrfRes.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const res = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    redirect: "manual",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: csrfCookie },
    body: new URLSearchParams({ csrfToken, callbackUrl: `${BASE}/user` }),
  });
  const session = res.headers.getSetCookie().map((c) => c.split(";")[0]).find((c) => c.includes("session-token"));
  assert.ok(session, "Keine Sitzung erhalten");
  return `${csrfCookie}; ${session}`;
}

const base = {
  action: "chat",
  language: "python",
  problemSlug: "hedef-cifti-var-mi",
  problemTitle: "Hedef Çifti",
  problemDescription: "Beschreibung",
  userCode: "print(1)",
  question: "Was ist falsch?",
};

function ask(body: unknown) {
  return fetch(`${BASE}/api/ai`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify(body),
  });
}

test("TC-AI-02: höchstens 10 Anfragen pro Minute, die 11. -> 429", async () => {
  cookie = await login();
  const statuses: number[] = [];
  for (let i = 0; i < 11; i++) statuses.push((await ask(base)).status);
  assert.ok(statuses.slice(0, 10).every((s) => s !== 429), `Anfragen 1-10: ${statuses}`);
  assert.equal(statuses[10], 429);
});

test("TC-AI-01: Längengrenzen 12 000 / 3 000 / 1 000 Zeichen", async () => {
  const tooLong: [string, unknown][] = [
    ["Code 12 001", { ...base, userCode: "x".repeat(12_001) }],
    ["Fehlermeldung 3 001", { ...base, action: "explain-error", errorMessage: "e".repeat(3_001) }],
    ["Frage 1 001", { ...base, question: "q".repeat(1_001) }],
  ];
  for (const [name, body] of tooLong) assert.equal((await ask(body)).status, 400, name);
  // Genau an der Grenze: keine 400 (wegen TC-AI-02 kommt hier 429, die Länge wurde also akzeptiert).
  const exact: [string, unknown][] = [
    ["Code 12 000", { ...base, userCode: "x".repeat(12_000) }],
    ["Fehlermeldung 3 000", { ...base, action: "explain-error", errorMessage: "e".repeat(3_000) }],
    ["Frage 1 000", { ...base, question: "q".repeat(1_000) }],
  ];
  for (const [name, body] of exact) assert.notEqual((await ask(body)).status, 400, name);
});
