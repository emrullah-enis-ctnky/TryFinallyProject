/**
 * TC-JDG-09 — Integrationstest: Systemfehler (FA-8, UC-3 Misserfolg)
 * Das Docker-Image für Python wird für die Dauer des Tests umbenannt, damit die Sandbox nicht
 * starten kann. Erwartet wird INTERNAL_ERROR; danach wird das Image wiederhergestellt und
 * dieselbe Lösung erneut geprüft (Einreichung wiederholbar).
 * Läuft absichtlich NICHT mit `npm test`, weil es ein gemeinsames Image verändert:
 *   npx tsx --test tests/judge/system-error.ts
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { LANGUAGES } from "../../judge/engine/config.ts";
import { judge, loadJudgeProblem, testsFor } from "../../judge/engine/index.ts";

const IMAGE = LANGUAGES.python.image;
const BACKUP = `${IMAGE}-tc-jdg-09`;
const docker = (...args: string[]) => execFileSync("docker", args, { stdio: "pipe" });

test("TC-JDG-09: Sandbox nicht startbar -> INTERNAL_ERROR, danach wiederholbar", async () => {
  const problem = await loadJudgeProblem("hedef-cifti-var-mi");
  assert.ok(problem);
  const code = await readFile(path.join(process.cwd(), "problems", "hedef-cifti-var-mi", "solutions", "solution.py"), "utf8");
  const request = { language: "python" as const, code, starterCode: problem.starterCode.python, tests: testsFor(problem, "submit") };

  docker("tag", IMAGE, BACKUP);
  docker("rmi", IMAGE);
  try {
    const broken = await judge(request);
    assert.equal(broken.verdict, "INTERNAL_ERROR");
    assert.equal(broken.passedCount, 0);
  } finally {
    docker("tag", BACKUP, IMAGE);
    docker("rmi", BACKUP);
  }
  const retry = await judge(request);
  assert.equal(retry.verdict, "ACCEPTED");
});
