"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Lock } from "lucide-react";
import type { GameAchievement } from "@/lib/steam";

function formatDate(unix: number): string {
  return new Date(unix * 1000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getRarityLabel(pct: number): string {
  if (pct <= 1) return "Ultra Rare";
  if (pct <= 5) return "Rare";
  if (pct <= 15) return "Uncommon";
  return "Common";
}

function getBgFillColor(pct: number, achieved: boolean): string {
  if (!achieved) return "bg-border/20";
  if (pct <= 1) return "bg-amber-500/15";
  if (pct <= 5) return "bg-primary/12";
  if (pct <= 15) return "bg-violet-500/10";
  return "bg-muted-foreground/8";
}

function getBorderColor(pct: number, achieved: boolean): string {
  if (!achieved) return "border-border/30";
  if (pct <= 1) return "border-amber-500/60";
  if (pct <= 5) return "border-primary/60";
  if (pct <= 15) return "border-violet-500/60";
  return "border-border/50";
}

interface GameAchievementCardProps {
  achievement: GameAchievement;
  index: number;
}

export function GameAchievementCard({
  achievement,
  index,
}: GameAchievementCardProps) {
  const { name, description, icon, icongray, achieved, unlocktime, rarity } =
    achievement;

  const iconSrc = achieved ? icon : icongray || icon;
  const fillColor = getBgFillColor(rarity, achieved);
  const borderColor = getBorderColor(rarity, achieved);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: Math.min(index * 0.025, 0.5),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`relative flex items-start gap-3 overflow-hidden rounded-xl border p-3 transition-all ${borderColor} ${
        achieved ? "" : "opacity-55"
      }`}
    >
      {/* Background fill representing global completion % */}
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 ${fillColor} transition-all`}
        style={{ width: `${Math.min(rarity, 100)}%` }}
        aria-hidden
      />

      {/* Achievement icon */}
      <div className="relative z-10 h-10 w-10 shrink-0 overflow-hidden rounded-lg">
        {iconSrc ? (
          <Image
            src={iconSrc}
            alt={name}
            fill
            className={`object-cover ${achieved ? "" : "grayscale"}`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-secondary">
            <Lock className="h-4 w-4 text-muted-foreground" />
          </div>
        )}
      </div>

      {/* Text content */}
      <div className="relative z-10 min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-sm font-medium leading-tight">{name}</p>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {rarity}%
          </span>
        </div>
        {description && (
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
            {description}
          </p>
        )}
        <div className="mt-1.5 flex items-center gap-2 text-xs">
          <span
            className={achieved ? "text-emerald-500" : "text-muted-foreground/60"}
          >
            {achieved ? "Unlocked" : "Locked"}
          </span>
          {achieved && unlocktime > 0 && (
            <>
              <span className="text-border">·</span>
              <span className="text-muted-foreground">{formatDate(unlocktime)}</span>
            </>
          )}
          <span className="text-border">·</span>
          <span className="text-muted-foreground">{getRarityLabel(rarity)}</span>
          <span className="text-border">·</span>
          <span className="text-muted-foreground/60">
            {rarity}% of players
          </span>
        </div>
      </div>
    </motion.div>
  );
}
