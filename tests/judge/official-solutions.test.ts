/**
 * TC-JDG-06 — Integrationstest: Judge-Engine + Docker-Sandbox in allen drei Sprachen (NFA 2)
 * Die offiziellen Lösungen von drei Aufgaben mit unterschiedlichen Datentypen
 * (Array + Zahl -> bool, 2D-Array, Text) müssen in C++, Java und Python akzeptiert werden.
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import type { JudgeLanguage } from "../../src/features/judge/types.ts";
import { judge, loadJudgeProblem, testsFor } from "../../judge/engine/index.ts";

const PROBLEMS = ["hedef-cifti-var-mi", "iki-matrisin-toplami", "metni-sikistir"];
const FILES: Record<JudgeLanguage, string> = { cpp: "solution.cpp", java: "Solution.java", python: "solution.py" };

for (const slug of PROBLEMS) {
  for (const language of Object.keys(FILES) as JudgeLanguage[]) {
    test(`TC-JDG-06: ${slug} (${language}) wird akzeptiert`, async () => {
      const problem = await loadJudgeProblem(slug);
      assert.ok(problem, `Aufgabe ${slug} fehlt`);
      const code = await readFile(path.join(process.cwd(), "problems", slug, "solutions", FILES[language]), "utf8");
      const result = await judge({
        language,
        code,
        starterCode: problem.starterCode[language],
        tests: testsFor(problem, "submit"),
      });
      assert.equal(result.verdict, "ACCEPTED");
      assert.equal(result.passedCount, result.totalCount);
    });
  }
}
