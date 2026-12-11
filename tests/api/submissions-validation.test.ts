/**
 * TC-API-01..08 — Integrationstest: Validierung der Eingabedaten bei Code-Ausführung und Einreichung
 * Testet POST /api/submissions gegen einen laufenden Server (npm run build && npm start).
 *   BASE_URL=http://localhost:3000 node --import tsx --test tests/api/submissions-validation.test.ts
 * Angemeldet wird mit dem Testkonto der Entwicklungsumgebung (Credentials-Provider).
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

function submit(body: unknown, withCookie = true) {
  return fetch(`${BASE}/api/submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(withCookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify(body),
  });
}

const valid = { problemSlug: "hedef-cifti-var-mi", language: "python", kind: "run", code: "class Solution:\n    def hasPairSum(self, nums, target):\n        return True\n" };

test("TC-API-01: ohne Anmeldung -> 401", async () => {
  assert.equal((await submit(valid, false)).status, 401);
});

test("TC-API-02..07: ungültige Eingaben -> 400/404", async () => {
  cookie = await login();
  const cases: [string, unknown, number][] = [
    ["nicht unterstützte Sprache", { ...valid, language: "javascript" }, 400],
    ["leerer Code", { ...valid, code: "   " }, 400],
    ["Code größer als 64 KB", { ...valid, code: "#".repeat(64 * 1024 + 1) }, 400],
    ["ungültige Art (kind)", { ...valid, kind: "test" }, 400],
    ["ungültiger Aufgabenname", { ...valid, problemSlug: "../etc/passwd" }, 400],
    ["unbekannte Aufgabe", { ...valid, problemSlug: "gibt-es-nicht" }, 404],
  ];
  for (const [name, body, status] of cases) {
    const res = await submit(body);
    assert.equal(res.status, status, name);
  }
});

test("TC-API-08: gültige Eingabe -> 202, zweite gleichzeitige Einreichung -> 429", async () => {
  const first = await submit(valid);
  assert.equal(first.status, 202);
  const { submissionId } = (await first.json()) as { submissionId: string };
  assert.equal((await submit(valid)).status, 429);
  // Warten, bis der Judge-Worker fertig ist, damit keine Einreichung hängen bleibt.
  for (let i = 0; i < 60; i++) {
    const view = (await (await fetch(`${BASE}/api/submissions/${submissionId}`, { headers: { Cookie: cookie } })).json()) as { status: string };
    if (view.status !== "PENDING" && view.status !== "RUNNING") break;
    await new Promise((r) => setTimeout(r, 1000));
  }
});
