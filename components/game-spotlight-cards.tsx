"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Clock, Gamepad2, Sparkles, Trophy, Zap } from "lucide-react";
import type { GameSpotlightPayload } from "@/lib/steam";
import { FALLBACK_SHOWCASE_HEADER_IMAGE } from "@/lib/showcase-assets";

function SpotlightBanner({
  src,
  gameName,
}: {
  src: string;
  gameName: string;
}) {
  const [broken, setBroken] = useState(false);
  const effective = src.trim() || FALLBACK_SHOWCASE_HEADER_IMAGE;

  if (broken) {
    return (
      <div className="flex min-h-[220px] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary/30 via-card to-secondary px-6 py-12">
        <Gamepad2 className="h-14 w-14 text-primary/90" aria-hidden />
        <p className="text-center text-sm font-medium text-muted-foreground">
          {gameName}
        </p>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- needs reliable onError fallback for CDN URLs
    <img
      src={effective}
      alt=""
      className="absolute inset-0 h-full w-full object-cover object-center"
      onError={() => setBroken(true)}
      loading="lazy"
    />
  );
}

function AchievementRow({
  a,
}: {
  a: GameSpotlightPayload["achievementsPreview"][0];
}) {
  const src = a.achieved ? a.icon : a.icongray || a.icon;
  return (
    <div className="flex items-start gap-2 rounded-lg border border-border/40 bg-background/40 px-2 py-1.5">
      <div className="relative mt-0.5 h-8 w-8 shrink-0 overflow-hidden rounded-md bg-secondary">
        {src ? (
          <Image src={src} alt="" fill className="object-cover" sizes="32px" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium leading-tight">{a.name}</p>
        <p className="text-[10px] tabular-nums text-muted-foreground">
          {a.rarity}% have this
        </p>
        {a.description ? (
          <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
            {a.description}
          </p>
        ) : null}
      </div>
      <span
        className={`shrink-0 rounded px-1 text-[10px] font-medium uppercase ${
          a.achieved
            ? "bg-primary/20 text-primary"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {a.achieved ? "✓" : "…"}
      </span>
    </div>
  );
}

function SpotlightCardInner({
  game,
  badge,
  BadgeIcon,
}: {
  game: GameSpotlightPayload;
  badge: string;
  BadgeIcon: typeof Sparkles;
}) {
  const pct =
    game.totalAchievements > 0
      ? Math.round((game.achievementsEarned / game.totalAchievements) * 100)
      : 0;

  const storeHref =
    game.appid != null
      ? `https://store.steampowered.com/app/${game.appid}`
      : null;

  const bannerSrc =
    game.coverImage?.trim() || FALLBACK_SHOWCASE_HEADER_IMAGE;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="w-full overflow-hidden rounded-none border-x-0 border-y border-border/50 bg-card/50 shadow-xl backdrop-blur-md sm:rounded-2xl sm:border"
    >
      {/* Full-width banner image */}
      <div className="relative aspect-[21/9] min-h-[180px] w-full max-h-[320px] sm:aspect-[24/9] sm:min-h-[200px] md:max-h-[380px]">
        <SpotlightBanner src={bannerSrc} gameName={game.name} />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent sm:from-background/70"
          aria-hidden
        />
      </div>

      <div className="flex w-full flex-col gap-4 px-4 py-5 sm:px-8 sm:py-6 md:px-10 lg:px-12">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-primary">
            <BadgeIcon className="h-3 w-3" />
            {badge}
          </span>
          {game.isPlaceholder ? (
            <span className="text-[11px] text-muted-foreground">
              Steam stats when available · Placeholder hero until FH6 is on Steam
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl md:text-3xl">
              {game.name}
            </h2>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 shrink-0" />
                {game.hoursPlayed}h on record
              </span>
              {!game.isPlaceholder && game.totalAchievements > 0 ? (
                <span className="flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 shrink-0" />
                  {game.achievementsEarned}/{game.totalAchievements}
                </span>
              ) : null}
            </div>
          </div>
          {storeHref ? (
            <Link
              href={storeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Steam store →
            </Link>
          ) : null}
        </div>

        {!game.isPlaceholder && game.totalAchievements > 0 ? (
          <>
            <div className="max-w-3xl space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Achievements</span>
                <span className="tabular-nums">{pct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className={`h-full rounded-full transition-all ${
                    game.isPerfect ? "bg-primary" : "bg-muted-foreground"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="w-full">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Recent & next targets
              </p>
              <div className="grid max-h-60 gap-2 overflow-y-auto pr-1 sm:max-h-72 sm:grid-cols-2 lg:grid-cols-3">
                {game.achievementsPreview.map((ach, i) => (
                  <AchievementRow key={`${ach.name}-${i}`} a={ach} />
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </motion.div>
  );
}

export function GameSpotlightCards({
  featured,
  liveSteam,
}: {
  featured?: GameSpotlightPayload | null;
  liveSteam?: GameSpotlightPayload | null;
}) {
  if (!featured && !liveSteam) return null;

  return (
    <div className="flex w-full flex-col gap-8 lg:gap-10">
      {featured ? (
        <SpotlightCardInner
          game={featured}
          badge={
            featured.liveOnSteam ? "Spotlight · Live on Steam" : "Spotlight game"
          }
          BadgeIcon={featured.liveOnSteam ? Zap : Sparkles}
        />
      ) : null}
      {liveSteam ? (
        <SpotlightCardInner
          game={liveSteam}
          badge="Playing now on Steam"
          BadgeIcon={Gamepad2}
        />
      ) : null}
    </div>
  );
}
