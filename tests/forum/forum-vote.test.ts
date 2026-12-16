/**
 * TC-FRM-05 — Integrationstest: Bewertung eines Themas (UC-5)
 * Eine positive Bewertung erhöht den Zähler um genau 1, das Zurücknehmen senkt ihn um genau 1,
 * und der Zähler wird nie negativ.
 * Start: npx tsx --test tests/forum/forum-vote.test.ts (Datenbank muss laufen)
 */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import test from "node:test";

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

test("TC-FRM-05: Bewertung ändert den Zähler um genau 1", async () => {
  const { default: db } = await import("../../src/lib/db");
  const forum = await import("../../src/features/forum/service");
  const author = await db.user.create({ data: { name: "Vote Autor", email: `vote-${randomUUID()}@test.local` } });
  const thread = await forum.createThread({ title: "Vote", content: "x", category: "genel", tags: [], authorId: author.id });
  try {
    assert.equal(thread.votes, 0);
    assert.equal(await forum.toggleThreadVote(thread.id, true), 1);
    assert.equal((await forum.getThreadById(thread.id))?.votes, 1, "nach dem Neuladen");
    assert.equal(await forum.toggleThreadVote(thread.id, false), 0);
    assert.equal(await forum.toggleThreadVote(thread.id, false), 0, "nie negativ");
  } finally {
    await db.thread.delete({ where: { id: thread.id } });
    await db.user.delete({ where: { id: author.id } });
    await db.$disconnect();
  }
});
