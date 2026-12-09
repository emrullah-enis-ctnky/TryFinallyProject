"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle, Clock, ArrowRight, Code2 } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { format } from "@/i18n/config";

export default function LearnPage() {
  const { m } = useI18n();
  const [selectedTopic, setSelectedTopic] = useState("algoritma-nedir");

  return (
    <div className="space-y-6">
      {/* Üst Başlık */}
      <div className="border-b border-border pb-4">
        <h1 className="text-3xl font-extrabold text-foreground flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-primary" />
          <span>{m.learn.title}</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {m.learn.subtitle}
        </p>
      </div>

      {/* 2 Kolonlu Düzen: Sol = Konu Ağacı, Sağ = İçerik Okuyucu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[580px]">
        {/* SOL KOLON: Konu Haritası (4 Kolon) */}
        <div className="lg:col-span-4 rounded-lg border border-border bg-surface p-4 space-y-4">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            {m.learn.steps}
          </h2>

          {/* Modül 1 */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-foreground">{m.learn.module1}</h3>
            <div className="space-y-1">
              <button
                onClick={() => setSelectedTopic("algoritma-nedir")}
                className={`w-full flex items-center justify-between p-2.5 rounded-md text-xs font-medium text-left transition-colors cursor-pointer ${
                  selectedTopic === "algoritma-nedir"
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "hover:bg-secondary text-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-accent" />
                  <span>{m.learn.topicAlgorithm}</span>
                </div>
                <span className="text-[10px] opacity-80">{format(m.learn.minutes, { n: 10 })}</span>
              </button>

              <button
                onClick={() => setSelectedTopic("big-o")}
                className={`w-full flex items-center justify-between p-2.5 rounded-md text-xs font-medium text-left transition-colors cursor-pointer ${
                  selectedTopic === "big-o"
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "hover:bg-secondary text-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 rounded-full border border-muted-foreground/40" />
                  <span>{m.learn.topicBigO}</span>
                </div>
                <span className="text-[10px] opacity-80">{format(m.learn.minutes, { n: 15 })}</span>
              </button>
            </div>
          </div>

          {/* Modül 2 */}
          <div className="space-y-2 pt-3 border-t border-border">
            <h3 className="text-sm font-bold text-foreground">{m.learn.module2}</h3>
            <div className="space-y-1">
              <button
                onClick={() => setSelectedTopic("two-pointers")}
                className={`w-full flex items-center justify-between p-2.5 rounded-md text-xs font-medium text-left transition-colors cursor-pointer ${
                  selectedTopic === "two-pointers"
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "hover:bg-secondary text-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 rounded-full border border-muted-foreground/40" />
                  <span>{m.learn.topicTwoPointers}</span>
                </div>
                <span className="text-[10px] opacity-80">{format(m.learn.minutes, { n: 20 })}</span>
              </button>
            </div>
          </div>
        </div>

        {/* SAĞ KOLON: Seçilen Konunun Okuma Paneli (8 Kolon) */}
        <div className="lg:col-span-8 rounded-lg border border-border bg-surface p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="px-2 py-0.5 rounded bg-secondary text-secondary-foreground font-semibold">
                {m.learn.lesson}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {m.learn.readingTime}
              </span>
            </div>

            <h2 className="text-2xl font-black text-foreground">
              {selectedTopic === "algoritma-nedir"
                ? m.learn.headingAlgorithm
                : selectedTopic === "big-o"
                ? m.learn.headingBigO
                : m.learn.headingTwoPointers}
            </h2>

            <div className="prose prose-sm text-foreground/90 leading-relaxed space-y-4 text-sm">
              <p>
                {m.learn.intro}
              </p>
              <div className="p-4 rounded-lg bg-secondary/50 border border-border space-y-2">
                <p className="font-bold text-foreground text-xs uppercase tracking-wide">
                  {m.learn.propertiesTitle}
                </p>
                <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground">
                  <li><strong>{m.learn.inputTerm}</strong> {m.learn.inputText}</li>
                  <li><strong>{m.learn.definitenessTerm}</strong> {m.learn.definitenessText}</li>
                  <li><strong>{m.learn.finitenessTerm}</strong> {m.learn.finitenessText}</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Alt Eylemler */}
          <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              href="/problems/iki-sayiyi-toplama"
              className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
            >
              <Code2 className="w-4 h-4" />
              <span>{m.learn.practiceLink}</span>
            </Link>

            <button className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:opacity-95 cursor-pointer">
              <span>{m.learn.nextTopic}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
