/**
 * TC-FRM-01..03 — Integrationstest: Forum-Service mit echter Datenbank (FA-10 bis FA-13)
 * Legt zwei temporäre Benutzer an, schreibt Thema und Antworten und löscht am Ende alles wieder.
 * Start: npx tsx --test tests/forum/forum-service.test.ts (Datenbank muss laufen)
 */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import test from "node:test";

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

test("TC-FRM: Thema, Antworten und Lösung werden gespeichert", async (t) => {
  const { default: db } = await import("../../src/lib/db");
  const forum = await import("../../src/features/forum/service");

  const suffix = randomUUID();
  const author = await db.user.create({ data: { name: "Forum Autor", email: `autor-${suffix}@test.local` } });
  const helper = await db.user.create({ data: { name: "Forum Helfer", email: `helfer-${suffix}@test.local` } });
  let threadId = "";

  try {
    await t.test("TC-FRM-01: Thema wird mit Autor gespeichert (FA-10, FA-12)", async () => {
      const thread = await forum.createThread({
        title: "Testthema",
        content: "Inhalt",
        category: "unbekannt",
        tags: ["test"],
        authorId: author.id,
      });
      threadId = thread.id;
      const loaded = await forum.getThreadById(threadId);
      assert.equal(loaded?.authorName, "Forum Autor");
      assert.equal(loaded?.category, "genel", "unbekannte Kategorie wird zu 'genel'");
      assert.deepEqual(loaded?.tags, ["test"]);
    });

    await t.test("TC-FRM-02: Antworten werden als Baum geladen (FA-11)", async () => {
      assert.equal(await forum.addCommentToThread(threadId, "Antwort", helper.id), true);
      const first = (await forum.getThreadById(threadId))!.comments![0];
      assert.equal(await forum.addCommentToThread(threadId, "Rückfrage", author.id, first.id), true);
      assert.equal(await forum.addCommentToThread("gibt-es-nicht", "x", author.id), false);

      const loaded = await forum.getThreadById(threadId);
      assert.equal(loaded?.commentCount, 2);
      assert.equal(loaded?.comments?.length, 1);
      assert.equal(loaded?.comments?.[0].authorName, "Forum Helfer");
      assert.equal(loaded?.comments?.[0].replies?.[0].content, "Rückfrage");
    });

    await t.test("TC-FRM-03: nur der Autor des Themas markiert eine Lösung (FA-13)", async () => {
      const answer = (await forum.getThreadById(threadId))!.comments![0];

      assert.equal(await forum.toggleAcceptedAnswer(threadId, answer.id, helper.id), false);
      assert.equal((await forum.getThreadById(threadId))?.isResolved, false);

      assert.equal(await forum.toggleAcceptedAnswer(threadId, answer.id, author.id), true);
      let loaded = await forum.getThreadById(threadId);
      assert.equal(loaded?.isResolved, true);
      assert.equal(loaded?.comments?.[0].isAcceptedSolution, true);

      // Zweiter Klick nimmt die Markierung wieder weg.
      assert.equal(await forum.toggleAcceptedAnswer(threadId, answer.id, author.id), true);
      loaded = await forum.getThreadById(threadId);
      assert.equal(loaded?.isResolved, false);
      assert.equal(loaded?.comments?.[0].isAcceptedSolution, false);
    });
  } finally {
    if (threadId) {
      await db.comment.deleteMany({ where: { threadId } });
      await db.thread.delete({ where: { id: threadId } });
    }
    await db.user.deleteMany({ where: { id: { in: [author.id, helper.id] } } });
    await db.$disconnect();
  }
});
