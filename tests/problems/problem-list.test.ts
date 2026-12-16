/**
 * TC-PRB-01 — Komponententest: jede Aufgabe aus dem Aufgabenordner erscheint in der Liste (FA-3)
 */
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

test("TC-PRB-01: Anzahl in der Aufgabenliste = Anzahl im Aufgabenordner", async () => {
  const { getProblemSummaries } = await import("../../src/features/problems/service");
  const dirs = (await readdir(path.join(process.cwd(), "problems"), { withFileTypes: true }))
    .filter((d) => d.isDirectory()).map((d) => d.name).sort();
  for (const lang of ["tr", "en", "de"] as const) {
    const slugs = (await getProblemSummaries(lang)).map((p) => p.slug).sort();
    assert.deepEqual(slugs, dirs, `Sprache ${lang}`);
  }
  console.log(`# ${dirs.length} Aufgaben im Ordner und in der Liste`);
});
