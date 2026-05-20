"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface AchievementCardProps {
  name: string;
  description: string;
  icon: string;
  game: string;
  rarity: number;
  unlockedAt: string;
  index: number;
}

function getRarityColor(rarity: number): string {
  if (rarity <= 1) return "border-amber-500/60 bg-amber-500/10";
  if (rarity <= 5) return "border-primary/60 bg-primary/10";
  if (rarity <= 15) return "border-violet-500/60 bg-violet-500/10";
  return "border-border/50 bg-card/50";
}

function getRarityLabel(rarity: number): string {
  if (rarity <= 1) return "Ultra Rare";
  if (rarity <= 5) return "Rare";
  if (rarity <= 15) return "Uncommon";
  return "Common";
}

export function AchievementCard({
  name,
  description,
  icon,
  game,
  rarity,
  unlockedAt,
  index,
}: AchievementCardProps) {
  const rarityColor = getRarityColor(rarity);
  const rarityLabel = getRarityLabel(rarity);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ x: 4 }}
      className={`group flex items-start gap-4 rounded-xl border p-4 backdrop-blur-sm transition-all ${rarityColor}`}
    >
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
        <Image src={icon} alt={name} fill className="object-cover" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-medium">{name}</h3>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {rarity}%
          </span>
        </div>
        <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
          {description}
        </p>
        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <span>{game}</span>
          <span className="text-border">•</span>
          <span>{rarityLabel}</span>
          <span className="text-border">•</span>
          <span>{unlockedAt}</span>
        </div>
      </div>
    </motion.div>
  );
}
