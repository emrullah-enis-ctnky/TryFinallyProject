"use client";

/**
 * ==============================================================================
 * TryFinally — Oyunlaştırma UI Bileşenleri (Gamification UI)
 * ==============================================================================
 * Kullanıcı profil kartı, puan özeti ve kazanılan rozetler listesi.
 * ==============================================================================
 */

import React from "react";
import type { UserStats } from "./types";
import { Award, Flame, CheckCircle, MessageSquare } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { format } from "@/i18n/config";

interface UserStatsCardProps {
  stats: UserStats;
}

export const UserStatsCard: React.FC<UserStatsCardProps> = ({ stats }) => {
  const { m } = useI18n();
  return (
    <div className="p-6 rounded-lg border border-border bg-surface text-surface-foreground shadow-sm">
      <h3 className="text-base font-bold text-foreground mb-4">{m.stats.title}</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Toplam Puan */}
        <div className="p-4 rounded-lg bg-secondary/50 border border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Award className="w-4 h-4 text-primary" />
            <span>{m.stats.totalPoints}</span>
          </div>
          <span className="text-2xl font-extrabold text-foreground">{stats.totalPoints}</span>
        </div>

        {/* Çözülen Soru */}
        <div className="p-4 rounded-lg bg-secondary/50 border border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <CheckCircle className="w-4 h-4 text-accent" />
            <span>{m.stats.solved}</span>
          </div>
          <span className="text-2xl font-extrabold text-foreground">{stats.solvedProblemsCount}</span>
        </div>

        {/* Güncel Streak */}
        <div className="p-4 rounded-lg bg-secondary/50 border border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Flame className="w-4 h-4 text-destructive" />
            <span>{m.stats.streak}</span>
          </div>
          <span className="text-2xl font-extrabold text-foreground">{format(m.stats.streakDays, { n: stats.currentStreakDays })}</span>
        </div>

        {/* Forum İtibarı */}
        <div className="p-4 rounded-lg bg-secondary/50 border border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <MessageSquare className="w-4 h-4 text-primary" />
            <span>{m.stats.communityPoints}</span>
          </div>
          <span className="text-2xl font-extrabold text-foreground">{stats.forumReputation}</span>
        </div>
      </div>
    </div>
  );
};
