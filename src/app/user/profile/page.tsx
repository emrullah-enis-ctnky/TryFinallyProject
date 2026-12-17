import { Award, CheckCircle, Shield, Star } from "lucide-react";
import { redirect } from "next/navigation";
import { currentDbUser } from "@/lib/session-user";
import { getProfileStats } from "@/features/gamification/profile-service";
import { getLevelInfo } from "@/features/gamification/levels";
import { getProblemSummaries } from "@/features/problems";
import { ProfileStatsCard } from "@/features/gamification/ProfileStatsCard";

import { SignOutButton } from "@/components/profile/SignOutButton";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { getMessages } from "@/i18n/server";
import { format, INTL_LOCALES } from "@/i18n/config";

export default async function ProfilePage() {
  const user = await currentDbUser();

  if (!user) {
    redirect("/login");
  }

  const { locale, m } = await getMessages();
  const [stats, problems] = await Promise.all([
    getProfileStats(user.id),
    getProblemSummaries(locale),
  ]);
  // Çözülen sorunun başlığı veritabanında tek dilde durur; seçili dildeki başlığı soru dosyasından al.
  const problemTitles = new Map(
    problems.map((problem) => [problem.slug, problem.title]),
  );
  const dateLocale = INTL_LOCALES[locale];

  if (!stats) {
    throw new Error("Profil istatistikleri yüklenemedi.");
  }

  const displayName = user.name?.trim() || user.email || m.profile.defaultName;
  const email = user.email ?? m.profile.noEmail;

  // Toplam puana göre seviye ve ilerleme bilgilerini hesapla.
  const levelInfo = getLevelInfo(stats.totalPoints);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Kullanıcı Başlık Kartı */}
      <div className="p-6 rounded-lg border border-border bg-surface text-surface-foreground shadow-sm flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <UserAvatar
            src={user.image}
            name={displayName}
            sizeClassName="w-20 h-20"
            interactive={false}
            className="border-2 border-primary bg-primary/20 text-xl font-black"
          />
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl font-black text-foreground">
                {displayName}
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-accent/20 text-accent font-semibold">
                {format(m.common.level, { n: levelInfo.level })}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">{email}</p>
            <div className="flex items-center justify-center sm:justify-start gap-4 text-xs text-muted-foreground mt-2">
              <span className="flex items-center gap-1 text-accent font-medium">
                <Shield className="w-3.5 h-3.5" />
                {m.profile.activeMember}
              </span>
            </div>
          </div>
        </div>

        {/* Çıkış Yap Butonu */}
        <div className="flex flex-col items-center sm:items-end gap-3">
          <SignOutButton />
        </div>
      </div>

      {/* İstatistikler */}
      <ProfileStatsCard stats={stats} />

      {/* Seviye İlerlemesi */}
      <div className="p-6 rounded-lg border border-border bg-surface text-surface-foreground shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">
              {m.profile.levelProgress}
            </h2>
          </div>
          <span className="text-sm font-semibold text-primary">
            {format(m.common.level, { n: levelInfo.level })}
          </span>
        </div>

        {/* İlerleme Bilgileri */}
        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>
            {format(m.profile.pointsInLevel, {
              current: levelInfo.currentLevelPoints,
            })}
          </span>
          <span>
            {format(m.profile.percent, { n: levelInfo.progressPercent })}
          </span>
        </div>

        {/* İlerleme Çubuğu */}
        <div
          className="w-full h-3 rounded-full bg-secondary overflow-hidden"
          role="progressbar"
          aria-label={m.profile.levelProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={levelInfo.progressPercent}
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${levelInfo.progressPercent}%` }}
          />
        </div>

        {/* Sonraki Seviye Bilgisi */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-muted-foreground">
          <span>
            {format(m.profile.pointsToNext, { n: levelInfo.pointsRemaining })}
          </span>
          <span>
            {format(m.profile.nextLevel, { n: levelInfo.nextLevelPoints })}
          </span>
        </div>
      </div>

      {/* Rozet Vitrini */}
      <div className="p-6 rounded-lg border border-border bg-surface space-y-4">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <Award className="w-5 h-5 text-primary" />
          <span>
            {format(m.profile.badgesTitle, { n: stats.badges.length })}
          </span>
        </h2>

        {stats.badges.length === 0 ? (
          <div className="p-6 rounded-lg bg-secondary/20 border border-dashed border-border text-center space-y-2">
            <Award className="w-8 h-8 text-muted-foreground mx-auto" />
            <p className="text-sm font-medium text-foreground">
              {m.profile.noBadges}
            </p>
            <p className="text-xs text-muted-foreground">
              {m.profile.noBadgesHint}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {stats.badges.map((badge) => (
              <div
                key={badge.id}
                className="p-4 rounded-lg bg-secondary/50 border border-border flex items-start gap-3"
              >
                <div className="p-2.5 rounded-lg bg-primary/20 text-primary shrink-0">
                  <Award className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {m.badges[badge.id]?.name ?? badge.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {m.badges[badge.id]?.description ?? badge.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {format(m.profile.earnedOn, {
                      date: new Date(badge.unlockedAt).toLocaleDateString(
                        dateLocale,
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      ),
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Son Çözülen Sorular (Çözüm Geçmişi) */}
      <div className="p-6 rounded-lg border border-border bg-surface space-y-4">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-accent" />
          <span>{m.profile.historyTitle}</span>
        </h2>

        {stats.recentSolutions.length === 0 ? (
          <div className="p-6 rounded-lg bg-secondary/20 border border-dashed border-border text-center space-y-2">
            <CheckCircle className="w-8 h-8 text-muted-foreground mx-auto" />
            <p className="text-sm font-medium text-foreground">
              {m.profile.noSolutions}
            </p>
            <p className="text-xs text-muted-foreground">
              {m.profile.noSolutionsHint}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border text-xs">
            {stats.recentSolutions.map((solution) => (
              <div
                key={solution.problemId}
                className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <span className="font-bold text-foreground">
                    {problemTitles.get(solution.problemId) ?? solution.title}
                  </span>
                  <span className="ml-2 text-muted-foreground">
                    {format(m.profile.solvedWith, {
                      language: solution.language,
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-accent font-semibold">
                    {m.profile.success}
                  </span>
                  <span className="text-muted-foreground">
                    {new Date(solution.solvedAt).toLocaleDateString(
                      dateLocale,
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
