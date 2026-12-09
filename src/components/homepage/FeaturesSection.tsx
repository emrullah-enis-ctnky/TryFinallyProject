
import Link from "next/link";
import { ArrowRight, Target } from "lucide-react";
import { ProblemCard } from "@/features/problems";
import { getMessages } from "@/i18n/server";

type FeaturesSectionProps = {
  problems: Awaited<ReturnType<typeof import("@/features/problems").getProblems>>;
};

export default async function FeaturesSection({ problems }: FeaturesSectionProps) {
  const { m } = await getMessages();
  return (
    <section
      id="features"
      className="h-[100dvh] w-full snap-start bg-surface flex flex-col items-center justify-center px-4 md:px-12"
    >
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-2">
            <Target className="w-6 h-6" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-surface-foreground">
            {m.landing.featuresTitle} <br />
            <span className="text-primary">{m.landing.featuresTitleAccent}</span>
          </h2>

          <p className="text-lg text-muted-foreground">
            {m.landing.featuresText}
          </p>

          <ul className="space-y-3 pt-4 text-surface-foreground font-medium">
            <li className="flex items-center gap-3">
              <ArrowRight className="w-5 h-5 text-accent" />
              {m.landing.featureRealLife}
            </li>

            <li className="flex items-center gap-3">
              <ArrowRight className="w-5 h-5 text-accent" />
              {m.landing.featureInstant}
            </li>

            <li className="flex items-center gap-3">
              <ArrowRight className="w-5 h-5 text-accent" />
              {m.landing.featureLanguages}
            </li>
          </ul>
        </div>

        <div className="bg-background p-6 rounded-2xl border border-border shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h3 className="font-bold text-foreground">{m.landing.samplePractice}</h3>

            <Link
              href="/problems"
              className="text-sm text-primary hover:underline"
            >
              {m.common.seeAll}
            </Link>
          </div>

          <div className="space-y-3">
            {problems.slice(0, 3).map((problem) => (
              <ProblemCard key={problem.id} problem={problem} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
