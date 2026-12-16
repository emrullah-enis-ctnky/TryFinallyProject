/**
 * TC-JDG-10 — Integrationstest: „Ausführen“ mit richtiger Lösung (UC-2, FA-6)
 * Die offizielle Python-Lösung wird nur gegen die sichtbaren Beispieltests geprüft (kind = run)
 * und muss dort akzeptiert werden. Versteckte Tests werden dabei nicht ausgeführt.
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { judge, loadJudgeProblem, testsFor } from "../../judge/engine/index.ts";

test("TC-JDG-10: Ausführen mit richtiger Lösung -> ACCEPTED auf den Beispieltests", async () => {
  const problem = await loadJudgeProblem("hedef-cifti-var-mi");
  assert.ok(problem);
  const code = await readFile(path.join(process.cwd(), "problems", "hedef-cifti-var-mi", "solutions", "solution.py"), "utf8");
  const runTests = testsFor(problem, "run");
  assert.ok(runTests.length > 0 && runTests.length < testsFor(problem, "submit").length, "nur sichtbare Tests");
  const result = await judge({ language: "python", code, starterCode: problem.starterCode.python, tests: runTests });
  assert.equal(result.verdict, "ACCEPTED");
  assert.equal(result.passedCount, runTests.length);
});
