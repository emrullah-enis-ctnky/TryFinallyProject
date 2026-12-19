"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentDbUser } from "@/lib/session-user";
import { getMessages } from "@/i18n/server";
import {
  createThread,
  addCommentToThread,
  toggleThreadVote,
  toggleCommentVote,
  toggleAcceptedAnswer,
} from "./service";

const MAX_TITLE = 200;
const MAX_CONTENT = 10_000;
const MAX_TAGS = 5;

/** Konu ve yorum yazmak için giriş gerekir; yazar oturumdaki kullanıcıdır (FA-12). */
async function requireUser() {
  const user = await currentDbUser();
  if (!user) redirect("/login");
  return user;
}

export async function createThreadAction(formData: FormData) {
  const user = await requireUser();
  const title = formData.get("title")?.toString().trim().slice(0, MAX_TITLE) || "";
  const category = formData.get("category")?.toString().trim() || "genel";
  const content = formData.get("content")?.toString().trim().slice(0, MAX_CONTENT) || "";
  const tagsRaw = formData.get("tags")?.toString() || "";

  if (!title || !content) {
    const { m } = await getMessages();
    throw new Error(m.forum.requiredFieldsError);
  }

  const tags = tagsRaw
    .split(",")
    .map((tag) => tag.trim().slice(0, 30))
    .filter(Boolean)
    .slice(0, MAX_TAGS);

  const newThread = await createThread({ title, content, category, tags, authorId: user.id });

  revalidatePath("/forum");
  redirect(`/forum/${newThread.id}`);
}

export async function addCommentAction(threadId: string, content: string, parentCommentId?: string) {
  const user = await requireUser();
  const text = content.trim().slice(0, MAX_CONTENT);
  if (!text) return;

  await addCommentToThread(threadId, text, user.id, parentCommentId);
  revalidatePath(`/forum/${threadId}`);
  revalidatePath("/forum");
}

export async function toggleVoteAction(threadId: string, increment: boolean) {
  await requireUser();
  const updatedVotes = await toggleThreadVote(threadId, increment);
  revalidatePath("/forum");
  revalidatePath(`/forum/${threadId}`);
  return updatedVotes;
}

export async function toggleCommentVoteAction(threadId: string, commentId: string, increment: boolean) {
  await requireUser();
  const updatedVotes = await toggleCommentVote(threadId, commentId, increment);
  revalidatePath(`/forum/${threadId}`);
  return updatedVotes;
}

/** Sadece konu sahibi bir yanıtı çözüm olarak işaretleyebilir; servis bunu kontrol eder. */
export async function toggleSolutionAction(threadId: string, commentId: string) {
  const user = await requireUser();
  const changed = await toggleAcceptedAnswer(threadId, commentId, user.id);
  if (!changed) {
    const { m } = await getMessages();
    throw new Error(m.forum.onlyOwnerSolutionError);
  }
  revalidatePath(`/forum/${threadId}`);
  revalidatePath("/forum");
}
