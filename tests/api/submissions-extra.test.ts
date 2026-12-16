/**
 * TC-API-09..10 — Integrationstest: Grenzwert 64 KB (NFA-5) und Einreichungsverlauf (FA-9)
 *   BASE_URL=http://localhost:3000 npx tsx --test tests/api/submissions-extra.test.ts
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

const SLUG = "hedef-cifti-var-mi";
const solution = "class Solution:\n    def hasPairSum(self, nums, target):\n        return True\n";

async function submit(body: Record<string, unknown>) {
  return fetch(`${BASE}/api/submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ problemSlug: SLUG, language: "python", ...body }),
  });
}

async function waitDone(id: string) {
  for (let i = 0; i < 90; i++) {
    const view = (await (await fetch(`${BASE}/api/submissions/${id}`, { headers: { Cookie: cookie } })).json()) as { status: string };
    if (view.status !== "PENDING" && view.status !== "RUNNING") return view;
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("Einreichung nicht fertig");
}

test("TC-API-09: Code mit genau 65 536 Zeichen wird angenommen (202)", async () => {
  cookie = await login();
  const code = solution + "#".repeat(64 * 1024 - solution.length);
  assert.equal(code.length, 65_536);
  const res = await submit({ kind: "run", code });
  assert.equal(res.status, 202);
  await waitDone(((await res.json()) as { submissionId: string }).submissionId);
});

test("TC-API-10: neue Einreichung erscheint im Einreichungsverlauf", async () => {
  const res = await submit({ kind: "submit", code: solution });
  assert.equal(res.status, 202);
  const { submissionId } = (await res.json()) as { submissionId: string };
  await waitDone(submissionId);
  const list = (await (await fetch(`${BASE}/api/submissions?problem=${SLUG}`, { headers: { Cookie: cookie } })).json()) as {
    submissions: { id: string; status: string; createdAt: string }[];
  };
  assert.equal(list.submissions[0]?.id, submissionId, "neueste Einreichung steht oben");
  assert.ok(list.submissions[0].createdAt && list.submissions[0].status);
});
