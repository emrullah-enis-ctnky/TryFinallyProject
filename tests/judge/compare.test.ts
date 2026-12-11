/**
 * TC-JDG-01..04 — Komponententest: Ausgabevergleich des Judge-Systems (judge/engine/compare.ts)
 * Prüft, wann eine Programmausgabe als richtig gilt.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { valuesEqual } from "../../judge/engine/compare.ts";

test("TC-JDG-01: ganze Zahlen werden exakt verglichen", () => {
  assert.equal(valuesEqual(9, 9), true);
  assert.equal(valuesEqual(9, 10), false);
});

test("TC-JDG-02: Gleitkommazahlen mit Toleranz 1e-6", () => {
  assert.equal(valuesEqual(0.1 + 0.2, 0.3), true);
  assert.equal(valuesEqual(2.5, 2.6), false);
});

test("TC-JDG-03: Arrays werden elementweise und mit Reihenfolge verglichen", () => {
  assert.equal(valuesEqual([0, 1], [0, 1]), true);
  assert.equal(valuesEqual([1, 0], [0, 1]), false);
  assert.equal(valuesEqual([0, 1, 2], [0, 1]), false);
  assert.equal(valuesEqual([[1, 2], [3]], [[1, 2], [3]]), true);
});

test("TC-JDG-04: Strings, Booleans und null werden streng verglichen", () => {
  assert.equal(valuesEqual("Fizz", "Fizz"), true);
  assert.equal(valuesEqual("fizz", "Fizz"), false);
  assert.equal(valuesEqual(true, true), true);
  assert.equal(valuesEqual("1", 1), false);
  assert.equal(valuesEqual(null, null), true);
});

test("TC-JDG-07: Objekte werden schlüsselweise verglichen", () => {
  assert.equal(valuesEqual({ a: 1, b: [2, 3] }, { b: [2, 3], a: 1 }), true);
  assert.equal(valuesEqual({ a: 1 }, { a: 2 }), false);
  assert.equal(valuesEqual({ a: 1 }, { a: 1, b: 2 }), false);
});
