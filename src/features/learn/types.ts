import type { Messages } from "@/i18n/messages";

export type LearnTopicKey = keyof Messages["learn"]["topics"];
export type LearnModuleKey = keyof Messages["learn"]["modules"];

/** Öğrenme yolundaki bir ders. Metinler i18n dosyalarında (learn.topics.<key>). */
export interface LearnTopic {
  key: LearnTopicKey;
  module: LearnModuleKey;
  minutes: number;
  /** Dersin sonunda çözülecek sorunun slug'ı (problems/<slug>). */
  problemSlug: string;
}
