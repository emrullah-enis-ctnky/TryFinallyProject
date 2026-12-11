import type { LearnTopic } from "./types";

/** Derslerin sırası; "Sıradaki Konuya Geç" bu sırayı izler. */
export const LEARN_TOPICS: LearnTopic[] = [
  { key: "algorithm", module: "basics", minutes: 10, problemSlug: "artan-mi" },
  { key: "bigO", module: "basics", minutes: 15, problemSlug: "asal-sayi-adedi" },
  { key: "twoPointers", module: "arrays", minutes: 20, problemSlug: "hedef-cifti-var-mi" },
];
