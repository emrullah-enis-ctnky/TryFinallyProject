/**
 * TC-JDG-08 — Integrationstest: versteckte Testfälle bleiben verborgen (NFA-9)
 * Die Lösung ist richtig, außer beim versteckten Test mit leerer Liste (tc-03). Dort gibt sie
 * die Eingabe mit print aus und scheitert absichtlich. Im Ergebnis darf von dieser Eingabe
 * nichts ankommen: weder Eingabe, erwartete Ausgabe, eigene Ausgabe noch Fehlermeldung.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { judge, loadJudgeProblem, testsFor } from "../../judge/engine/index.ts";

const MARKER = "GEHEIM";

function solution(failure: string) {
  return `
print("${MARKER} beim Laden")

class Solution:
    def hasPairSum(self, nums, target):
        if not nums:
            print("${MARKER}", nums, target)
            ${failure}
        seen = set()
        for n in nums:
            if target - n in seen:
                return True
            seen.add(n)
        return False
`;
}

async function judgeHidden(failure: string) {
  const problem = await loadJudgeProblem("hedef-cifti-var-mi");
  assert.ok(problem, "Aufgabe hedef-cifti-var-mi fehlt");
  return judge({
    language: "python",
    code: solution(failure),
    starterCode: problem.starterCode.python,
    tests: testsFor(problem, "submit"),
  });
}

function assertNothingLeaks(result: Awaited<ReturnType<typeof judge>>) {
  assert.ok(result.failedTest, "ein Test sollte scheitern");
  assert.equal(result.failedTest.isHidden, true);
  assert.equal(result.failedTest.input, undefined);
  assert.equal(result.failedTest.expectedOutput, undefined);
  assert.equal(result.failedTest.actualOutput, undefined);
  assert.equal(result.failedTest.stdout, undefined);
  assert.equal(result.failedTest.error, undefined);
  assert.equal(result.extraStdout, undefined);
  assert.ok(!JSON.stringify(result).includes(MARKER), "Ausgabe des Programms im Ergebnis gefunden");
}

test("TC-JDG-08a: falsche Antwort bei verstecktem Test zeigt keine Daten", async () => {
  const result = await judgeHidden("return True");
  assert.equal(result.verdict, "WRONG_ANSWER");
  assertNothingLeaks(result);
});

test("TC-JDG-08b: Laufzeitfehler bei verstecktem Test zeigt keine Fehlermeldung", async () => {
  const result = await judgeHidden(`raise ValueError("${MARKER} " + str(target))`);
  assert.equal(result.verdict, "RUNTIME_ERROR");
  assertNothingLeaks(result);
});
