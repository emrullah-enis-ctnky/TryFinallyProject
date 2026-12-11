/**
 * NFA-6 — Messung der Antwortzeit: 20 Einreichungen je Programmiersprache nacheinander
 * (Musterlösung von hedef-cifti-var-mi), gemessen vom Absenden bis zum fertigen Ergebnis.
 *   Server und Judge-Worker müssen laufen: npx tsx tests/perf/response-time.ts
 */
import { readFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const RUNS = Number(process.env.RUNS ?? 20);
const FILES = { cpp: "solution.cpp", java: "Solution.java", python: "solution.py" } as const;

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
  if (!session) throw new Error("Keine Sitzung erhalten");
  return `${csrfCookie}; ${session}`;
}

async function measure(cookie: string, language: keyof typeof FILES, code: string): Promise<number> {
  const started = performance.now();
  const res = await fetch(`${BASE}/api/submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ problemSlug: "hedef-cifti-var-mi", language, kind: "submit", code }),
  });
  if (res.status !== 202) throw new Error(`Einreichung abgelehnt: ${res.status} ${await res.text()}`);
  const { submissionId: id } = (await res.json()) as { submissionId: string };
  for (;;) {
    await new Promise((r) => setTimeout(r, 250));
    const poll = await fetch(`${BASE}/api/submissions/${id}`, { headers: { Cookie: cookie } });
    const body = (await poll.json()) as { status: string };
    if (body.status !== "PENDING" && body.status !== "RUNNING") {
      if (body.status !== "ACCEPTED") throw new Error(`Unerwartetes Ergebnis: ${body.status}`);
      return (performance.now() - started) / 1000;
    }
  }
}

async function main() {
  const cookie = await login();
  for (const language of Object.keys(FILES) as (keyof typeof FILES)[]) {
    const code = await readFile(`problems/hedef-cifti-var-mi/solutions/${FILES[language]}`, "utf8");
    const times: number[] = [];
    for (let i = 0; i < RUNS; i += 1) times.push(await measure(cookie, language, code));
    times.sort((a, b) => a - b);
    const p95 = times[Math.ceil(0.95 * times.length) - 1];
    const under10 = times.filter((t) => t < 10).length;
    console.log(
      `${language.padEnd(6)} n=${times.length}  min ${times[0].toFixed(1)} s  median ${times[Math.floor(times.length / 2)].toFixed(1)} s  ` +
        `p95 ${p95.toFixed(1)} s  max ${times[times.length - 1].toFixed(1)} s  unter 10 s: ${under10}/${times.length}`,
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
