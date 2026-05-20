import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Trophy, Clock, Check } from "lucide-react";
import { marked } from "marked";
import { getSteamGameDetail } from "@/lib/steam";
import { getBlogContent } from "@/lib/blogs";
import { GameAchievementCard } from "@/components/game-achievement-card";

export const revalidate = 300;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function GamePage({ params }: PageProps) {
  const { slug } = await params;

  const [gameDetail, rawMarkdown] = await Promise.all([
    getSteamGameDetail(slug),
    Promise.resolve(getBlogContent(slug)),
  ]);

  if (!gameDetail) notFound();

  const blogHtml = rawMarkdown ? await marked(rawMarkdown) : null;

  const {
    name,
    coverImage,
    hoursPlayed,
    achievementsEarned,
    totalAchievements,
    isPerfect,
    achievements,
  } = gameDetail;

  const completionPct =
    totalAchievements > 0
      ? Math.round((achievementsEarned / totalAchievements) * 100)
      : 0;

  const unlockedCount = achievements.filter((a) => a.achieved).length;
  const lockedCount = achievements.length - unlockedCount;

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <div className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Link
            href="/#library"
            className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to library
          </Link>
          <span className="text-border/60">·</span>
          <span className="truncate text-sm font-medium">{name}</span>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-10">
        {/* Header: cover + info */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {/* Cover */}
          <div className="relative h-64 w-48 shrink-0 overflow-hidden rounded-2xl border border-border/50 sm:h-72 sm:w-52">
            <Image
              src={coverImage}
              alt={name}
              fill
              className="object-cover"
              priority
            />
          </div>

          {/* Info */}
          <div className="flex flex-col gap-4 pt-1">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {hoursPlayed}h played
                </span>
                {totalAchievements > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Trophy className="h-4 w-4" />
                    {achievementsEarned} / {totalAchievements} achievements
                  </span>
                )}
                {isPerfect && (
                  <span className="flex items-center gap-1.5 text-primary">
                    <Check className="h-4 w-4" />
                    Perfected
                  </span>
                )}
              </div>
            </div>

            {/* Achievement progress bar */}
            {totalAchievements > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Achievement progress</span>
                  <span className="tabular-nums font-medium text-foreground">
                    {completionPct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary sm:w-72">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isPerfect ? "bg-primary" : "bg-muted-foreground"
                    }`}
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {unlockedCount} unlocked · {lockedCount} locked
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Blog content */}
        {blogHtml && (
          <div className="mt-10 rounded-xl border border-border/50 bg-card/30 p-6 backdrop-blur-sm">
            <div
              className="blog-content"
              dangerouslySetInnerHTML={{ __html: blogHtml }}
            />
          </div>
        )}

        {/* Achievements list */}
        {achievements.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-4 text-lg font-semibold tracking-tight">
              Achievements
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {unlockedCount} of {totalAchievements}
              </span>
            </h2>

            <div className="grid gap-2 sm:grid-cols-2">
              {achievements.map((ach, i) => (
                <GameAchievementCard
                  key={ach.apiname}
                  achievement={ach}
                  index={i}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
