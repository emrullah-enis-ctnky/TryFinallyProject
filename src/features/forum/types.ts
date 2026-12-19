/**
 * ==============================================================================
 * TryFinally — Topluluk Forumu Tip Tanımları (Forum Types)
 * ==============================================================================
 * Bu dosya, forum başlıkları, yorumlar, oylamalar ve kategoriler için
 * temel domain modellerini içerir.
 * ==============================================================================
 */

export const FORUM_CATEGORIES = ["genel", "algoritmalar", "javascript", "python", "soru-cevap", "hata-yardim"] as const;
export type ForumCategory = (typeof FORUM_CATEGORIES)[number];

export interface ForumComment {
  id: string;
  threadId: string;
  authorId: string;
  authorName: string;
  authorImage?: string | null;
  content: string;
  createdAt: string;
  votes: number;
  isAcceptedSolution?: boolean;
  replies?: ForumComment[];
}

export interface ForumThread {
  id: string;
  title: string;
  content: string;
  category: ForumCategory;
  tags: string[];
  authorId: string;
  authorName: string;
  authorImage?: string | null;
  createdAt: string;
  votes: number;
  commentCount: number;
  isResolved: boolean;
  comments?: ForumComment[];
}
