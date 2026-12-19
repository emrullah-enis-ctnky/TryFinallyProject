/**
 * Forum servisi: konular, iç içe yanıtlar ve oylar PostgreSQL'de (Thread, Comment) tutulur.
 * Sadece sunucuda çalışır.
 */

import db from "@/lib/db";
import { logger } from "@/lib/logger";
import { FORUM_CATEGORIES, type ForumCategory, type ForumComment, type ForumThread } from "./types";

const AUTHOR = { select: { id: true, name: true, email: true, image: true } } as const;

function authorName(author: { name: string | null; email: string | null }): string {
  return author.name || author.email?.split("@")[0] || "?";
}

function toCategory(value: string): ForumCategory {
  return (FORUM_CATEGORIES as readonly string[]).includes(value) ? (value as ForumCategory) : "genel";
}

type ThreadRow = {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  votes: number;
  isResolved: boolean;
  createdAt: Date;
  author: { id: string; name: string | null; email: string | null; image: string | null };
};

function toThread(row: ThreadRow, commentCount: number): ForumThread {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: toCategory(row.category),
    tags: row.tags,
    authorId: row.author.id,
    authorName: authorName(row.author),
    authorImage: row.author.image,
    createdAt: row.createdAt.toISOString(),
    votes: row.votes,
    commentCount,
    isResolved: row.isResolved,
  };
}

export async function getForumThreads(): Promise<ForumThread[]> {
  logger.info("Forum", "Forum başlıkları listeleniyor");
  const rows = await db.thread.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: AUTHOR, _count: { select: { comments: true } } },
  });
  return rows.map((row) => toThread(row, row._count.comments));
}

/** Konuyu tüm yorumlarıyla getirir; yorumlar parentId'ye göre ağaç olarak dizilir. */
export async function getThreadById(id: string): Promise<ForumThread | null> {
  logger.info("Forum", "Başlık detayı isteniyor", { threadId: id });
  const row = await db.thread.findUnique({
    where: { id },
    include: { author: AUTHOR, comments: { include: { author: AUTHOR }, orderBy: { createdAt: "asc" } } },
  });
  if (!row) return null;

  const byId = new Map<string, ForumComment>();
  for (const comment of row.comments) {
    byId.set(comment.id, {
      id: comment.id,
      threadId: comment.threadId,
      authorId: comment.author.id,
      authorName: authorName(comment.author),
      authorImage: comment.author.image,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
      votes: comment.votes,
      isAcceptedSolution: comment.isAcceptedAnswer,
      replies: [],
    });
  }
  const roots: ForumComment[] = [];
  for (const comment of row.comments) {
    const node = byId.get(comment.id)!;
    const parent = comment.parentId ? byId.get(comment.parentId) : undefined;
    if (parent) parent.replies!.push(node);
    else roots.push(node);
  }

  return { ...toThread(row, row.comments.length), comments: roots };
}

export async function createThread(data: {
  title: string;
  content: string;
  category: string;
  tags: string[];
  authorId: string;
}): Promise<ForumThread> {
  const row = await db.thread.create({
    data: {
      title: data.title,
      content: data.content,
      category: toCategory(data.category),
      tags: data.tags,
      authorId: data.authorId,
    },
    include: { author: AUTHOR },
  });
  logger.info("Forum", "Yeni konu oluşturuldu", { threadId: row.id });
  return toThread(row, 0);
}

/**
 * Konuya yorum ya da bir yoruma yanıt ekler. Konu yoksa false döner.
 * Yanıtlanan yorum bu konuya ait değilse yorum doğrudan konuya eklenir.
 */
export async function addCommentToThread(
  threadId: string,
  content: string,
  authorId: string,
  parentCommentId?: string,
): Promise<boolean> {
  const thread = await db.thread.findUnique({ where: { id: threadId }, select: { id: true } });
  if (!thread) return false;

  const parent = parentCommentId
    ? await db.comment.findFirst({ where: { id: parentCommentId, threadId }, select: { id: true } })
    : null;

  const comment = await db.comment.create({
    data: { threadId, content, authorId, parentId: parent?.id ?? null },
  });
  logger.info("Forum", "Yeni yorum/yanıt eklendi", { threadId, commentId: comment.id, parentCommentId: parent?.id });
  return true;
}

/** Oy sayısını bir artırır ya da azaltır (sıfırın altına inmez). Konu yoksa null. */
export async function toggleThreadVote(threadId: string, increment: boolean): Promise<number | null> {
  if (increment) {
    await db.thread.updateMany({ where: { id: threadId }, data: { votes: { increment: 1 } } });
  } else {
    await db.thread.updateMany({ where: { id: threadId, votes: { gt: 0 } }, data: { votes: { decrement: 1 } } });
  }
  const thread = await db.thread.findUnique({ where: { id: threadId }, select: { votes: true } });
  if (thread) logger.info("Forum", "Konu oyu güncellendi", { threadId, votes: thread.votes });
  return thread?.votes ?? null;
}

export async function toggleCommentVote(threadId: string, commentId: string, increment: boolean): Promise<number | null> {
  const where = { id: commentId, threadId };
  if (increment) {
    await db.comment.updateMany({ where, data: { votes: { increment: 1 } } });
  } else {
    await db.comment.updateMany({ where: { ...where, votes: { gt: 0 } }, data: { votes: { decrement: 1 } } });
  }
  const comment = await db.comment.findFirst({ where, select: { votes: true } });
  return comment?.votes ?? null;
}

/**
 * Konu sahibi bir yorumu çözüm olarak işaretler (FA-13); konu "çözüldü" olur.
 * Konuda tek çözüm vardır. Zaten çözüm olan yorum seçilirse işaret kaldırılır.
 * Konu yoksa, yorum bu konuya ait değilse ya da kullanıcı konu sahibi değilse false döner.
 */
export async function toggleAcceptedAnswer(threadId: string, commentId: string, userId: string): Promise<boolean> {
  const thread = await db.thread.findUnique({ where: { id: threadId }, select: { authorId: true } });
  if (!thread || thread.authorId !== userId) return false;
  const comment = await db.comment.findFirst({ where: { id: commentId, threadId }, select: { isAcceptedAnswer: true } });
  if (!comment) return false;

  const accept = !comment.isAcceptedAnswer;
  await db.$transaction([
    db.comment.updateMany({ where: { threadId, isAcceptedAnswer: true }, data: { isAcceptedAnswer: false } }),
    ...(accept ? [db.comment.update({ where: { id: commentId }, data: { isAcceptedAnswer: true } })] : []),
    db.thread.update({ where: { id: threadId }, data: { isResolved: accept } }),
  ]);
  logger.info("Forum", accept ? "Yorum çözüm olarak işaretlendi" : "Çözüm işareti kaldırıldı", { threadId, commentId });
  return true;
}
