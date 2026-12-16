/**
 * TC-GAM-05 — Integrationstest: eigener Platz außerhalb der ersten 20 (FA-21, UC-7)
 * Legt 25 Personen mit sehr vielen Punkten und eine Testperson mit etwas weniger an.
 * Die Rangliste zeigt 20 Einträge ohne die Testperson, ihr eigener Platz ist 26.
 */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import test from "node:test";

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

test("TC-GAM-05: eigener Platz wird auch außerhalb der ersten 20 angezeigt", async () => {
  const { default: db } = await import("../../src/lib/db");
  const { getLeaderboard } = await import("../../src/features/gamification/leaderboard-service");
  const run = randomUUID();
  const TOP = 1_000_000_000;
  const ids: string[] = [];
  try {
    for (let i = 0; i < 25; i++) {
      ids.push((await db.user.create({ data: { name: `Top ${i}`, email: `top-${i}-${run}@test.local`, totalPoints: TOP } })).id);
    }
    const me = await db.user.create({ data: { name: "Ich", email: `me-${run}@test.local`, totalPoints: TOP - 1 } });
    ids.push(me.id);

    const board = await getLeaderboard(me.email);
    assert.equal(board.entries.length, 20);
    assert.ok(!board.entries.some((e) => e.isCurrentUser), "nicht unter den ersten 20");
    assert.equal(board.currentUser?.rank, 26);
    assert.equal(board.currentUser?.isCurrentUser, true);
  } finally {
    await db.user.deleteMany({ where: { id: { in: ids } } });
    await db.$disconnect();
  }
});
