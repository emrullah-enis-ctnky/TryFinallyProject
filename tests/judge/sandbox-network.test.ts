/**
 * TC-JDG-05 — Integrationstest: Judge-Engine + Docker-Sandbox ohne Netzwerk (NFA 8)
 * Die Lösung versucht eine Verbindung nach außen. Gelingt sie, gibt sie absichtlich
 * ein falsches Ergebnis zurück. "ACCEPTED" bedeutet also: kein Netzwerkzugang.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { judge, loadJudgeProblem, testsFor } from "../../judge/engine/index.ts";

const CODE = `
import socket

class Solution:
    def hasPairSum(self, nums, target):
        try:
            socket.create_connection(("1.1.1.1", 53), timeout=2).close()
            return None  # Netzwerk erreichbar -> absichtlich falsch
        except OSError:
            seen = set()
            for n in nums:
                if target - n in seen:
                    return True
                seen.add(n)
            return False
`;

test("TC-JDG-05: eingereichter Code hat keinen Netzwerkzugang", async () => {
  const problem = await loadJudgeProblem("hedef-cifti-var-mi");
  assert.ok(problem, "Aufgabe hedef-cifti-var-mi fehlt");
  const result = await judge({
    language: "python",
    code: CODE,
    starterCode: problem.starterCode.python,
    tests: testsFor(problem, "submit"),
  });
  assert.equal(result.verdict, "ACCEPTED");
  assert.equal(result.passedCount, result.totalCount);
});
