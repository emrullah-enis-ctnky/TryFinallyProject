"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, ArrowRight, Code2 } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { format } from "@/i18n/config";
import { LEARN_TOPICS, type LearnModuleKey } from "@/features/learn";

const MODULES = [...new Set(LEARN_TOPICS.map((topic) => topic.module))] as LearnModuleKey[];

export default function LearnPage() {
  const { m } = useI18n();
  const [index, setIndex] = useState(0);

  const topic = LEARN_TOPICS[index];
  const text = m.learn.topics[topic.key];
  const isLast = index === LEARN_TOPICS.length - 1;

  return (
    <div className="space-y-6">
      {/* Üst Başlık */}
      <div className="border-b border-border pb-4">
        <h1 className="text-3xl font-extrabold text-foreground flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-primary" />
          <span>{m.learn.title}</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{m.learn.subtitle}</p>
      </div>

      {/* 2 Kolonlu Düzen: Sol = Konu Ağacı, Sağ = İçerik Okuyucu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[580px]">
        <div className="lg:col-span-4 rounded-lg border border-border bg-surface p-4 space-y-4">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            {m.learn.steps}
          </h2>

          {MODULES.map((moduleKey, moduleIndex) => (
            <div key={moduleKey} className={`space-y-2 ${moduleIndex > 0 ? "pt-3 border-t border-border" : ""}`}>
              <h3 className="text-sm font-bold text-foreground">{m.learn.modules[moduleKey]}</h3>
              <div className="space-y-1">
                {LEARN_TOPICS.map((item, itemIndex) =>
                  item.module !== moduleKey ? null : (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setIndex(itemIndex)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-md text-xs font-medium text-left transition-colors cursor-pointer ${
                        itemIndex === index
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "hover:bg-secondary text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-3.5 h-3.5 rounded-full border border-muted-foreground/40" />
                        <span>{m.learn.topics[item.key].title}</span>
                      </div>
                      <span className="text-[10px] opacity-80">{format(m.learn.minutes, { n: item.minutes })}</span>
                    </button>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>

        {/* SAĞ KOLON: Seçilen Konunun Okuma Paneli */}
        <div className="lg:col-span-8 rounded-lg border border-border bg-surface p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="px-2 py-0.5 rounded bg-secondary text-secondary-foreground font-semibold">
                {format(m.learn.lesson, { n: index + 1 })}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {format(m.learn.readingTime, { n: topic.minutes })}
              </span>
            </div>

            <h2 className="text-2xl font-black text-foreground">{text.heading}</h2>

            <div className="prose prose-sm text-foreground/90 leading-relaxed space-y-4 text-sm">
              <p>{text.intro}</p>
              <div className="p-4 rounded-lg bg-secondary/50 border border-border space-y-2">
                <p className="font-bold text-foreground text-xs uppercase tracking-wide">{text.boxTitle}</p>
                <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground">
                  {text.points.map((point) => (
                    <li key={point.term}>
                      <strong>{point.term}</strong> {point.text}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Alt Eylemler */}
          <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              href={`/problems/${topic.problemSlug}`}
              className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
            >
              <Code2 className="w-4 h-4" />
              <span>{format(m.learn.practiceLink, { title: text.problemTitle })}</span>
            </Link>

            {!isLast && (
              <button
                type="button"
                onClick={() => setIndex(index + 1)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:opacity-95 cursor-pointer"
              >
                <span>{m.learn.nextTopic}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
