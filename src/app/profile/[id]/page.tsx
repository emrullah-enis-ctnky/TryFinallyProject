import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, CheckCircle, Shield, Star } from "lucide-react";
import db from "@/lib/db";
import { currentDbUserId } from "@/lib/session-user";
import { getProfileStats } from "@/features/gamification/profile-service";
import { getLevelInfo } from "@/features/gamification/levels";
import { ProfileStatsCard } from "@/features/gamification/ProfileStatsCard";
import { getProblemSummaries } from "@/features/problems";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { getMessages } from "@/i18n/server";
import { format, INTL_LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";

interface PublicProfilePageProps {
  params: Promise<{ id: string }>;
}

export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { id } = await params;

  const [user, { locale, m }, viewerId] = await Promise.all([
    db.user.findUnique({
      where: { id },
      select: { id: true, name: true, image: true },
    }),
    getMessages(),
    currentDbUserId(),
  ]);

  if (!user) {
    notFound();
  }

  const [stats, problems] = await Promise.all([
    getProfileStats(user.id),
    getProblemSummaries(locale),
  ]);

  if (!stats) {
    notFound();
  }

  const problemTitles = new Map(
    problems.map((problem) => [problem.slug, problem.title]),
  );
  const dateLocale = INTL_LOCALES[locale];
  const displayName = user.name?.trim() || m.profile.defaultName;
  const levelInfo = getLevelInfo(stats.totalPoints);
  const isOwnProfile = viewerId !== null && viewerId === user.id;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/forum"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{m.profile.backToForum}</span>
        </Link>

        {isOwnProfile && (
          <Link
            href="/user/profile"
            className="text-xs font-semibold text-primary hover:underline"
          >
            {m.profile.viewOwnProfile}
          </Link>
        )}
      </div>

      {/* Kullanıcı Başlık Kartı (e-posta gibi özel alanlar gösterilmez) */}
      <div className="flex flex-col items-center justify-between gap-6 rounded-lg border border-border bg-surface p-6 text-surface-foreground shadow-sm sm:flex-row sm:items-start">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <UserAvatar
            src={user.image}
            name={displayName}
            sizeClassName="w-20 h-20"
            interactive={false}
            className="border-2 border-primary bg-primary/20 text-xl font-black"
          />
          <div>
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <h1 className="text-2xl font-black text-foreground">
                {displayName}
              </h1>
              <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs font-semibold text-accent">
                {format(m.common.level, { n: levelInfo.level })}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-center gap-4 text-xs text-muted-foreground sm:justify-start">
              <span className="flex items-center gap-1 font-medium text-accent">
                <Shield className="h-3.5 w-3.5" />
                {m.profile.publicMember}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* İstatistikler */}
      <ProfileStatsCard stats={stats} />

      {/* Seviye İlerlemesi */}
      <div className="space-y-4 rounded-lg border border-border bg-surface p-6 text-surface-foreground shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">
              {m.profile.levelProgress}
            </h2>
          </div>
          <span className="text-sm font-semibold text-primary">
            {format(m.common.level, { n: levelInfo.level })}
          </span>
        </div>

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

        <div
          className="h-3 w-full overflow-hidden rounded-full bg-secondary"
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
      </div>

      {/* Rozet Vitrini */}
      <div className="space-y-4 rounded-lg border border-border bg-surface p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
          <Award className="h-5 w-5 text-primary" />
          <span>
            {format(m.profile.badgesTitle, { n: stats.badges.length })}
          </span>
        </h2>

        {stats.badges.length === 0 ? (
          <div className="space-y-2 rounded-lg border border-dashed border-border bg-secondary/20 p-6 text-center">
            <Award className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              {m.profile.publicNoBadges}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {stats.badges.map((badge) => (
              <div
                key={badge.id}
                className="flex items-start gap-3 rounded-lg border border-border bg-secondary/50 p-4"
              >
                <div className="shrink-0 rounded-lg bg-primary/20 p-2.5 text-primary">
                  <Award className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {m.badges[badge.id]?.name ?? badge.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {m.badges[badge.id]?.description ?? badge.description}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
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

      {/* Son Çözülen Sorular */}
      <div className="space-y-4 rounded-lg border border-border bg-surface p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
          <CheckCircle className="h-5 w-5 text-accent" />
          <span>{m.profile.historyTitle}</span>
        </h2>

        {stats.recentSolutions.length === 0 ? (
          <div className="space-y-2 rounded-lg border border-dashed border-border bg-secondary/20 p-6 text-center">
            <CheckCircle className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              {m.profile.publicNoSolutions}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border text-xs">
            {stats.recentSolutions.map((solution) => (
              <div
                key={solution.problemId}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <Link
                    href={`/problems/${solution.problemId}`}
                    className="font-bold text-foreground transition-colors hover:text-primary"
                  >
                    {problemTitles.get(solution.problemId) ?? solution.title}
                  </Link>
                  <span className="ml-2 text-muted-foreground">
                    {format(m.profile.solvedWith, {
                      language: solution.language,
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-accent">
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
