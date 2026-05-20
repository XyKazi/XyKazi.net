"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Trophy, Clock, Check, BookOpen } from "lucide-react";

interface GameTileProps {
  name: string;
  coverImage: string;
  achievementsEarned: number;
  totalAchievements: number;
  hoursPlayed: number;
  isPerfect: boolean;
  index: number;
  blogSlug?: string;
}

export function GameTile({
  name,
  coverImage,
  achievementsEarned,
  totalAchievements,
  hoursPlayed,
  isPerfect,
  index,
  blogSlug,
}: GameTileProps) {
  const hasAchievements = totalAchievements > 0;
  const progress = hasAchievements
    ? Math.round((achievementsEarned / totalAchievements) * 100)
    : 0;

  const inner = (
    <>
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <Image
          src={coverImage}
          alt={name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

        {isPerfect && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 + index * 0.05 }}
            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary"
          >
            <Check className="h-3.5 w-3.5 text-primary-foreground" />
          </motion.div>
        )}

        {blogSlug && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.35 + index * 0.05 }}
            className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-card/80 backdrop-blur-sm"
          >
            <BookOpen className="h-3 w-3 text-primary" />
          </motion.div>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 p-3">
        <h3 className="truncate text-sm font-medium">{name}</h3>

        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          {hasAchievements ? (
            <div className="flex items-center gap-1">
              <Trophy className="h-3 w-3" />
              <span className="tabular-nums">
                {achievementsEarned}/{totalAchievements}
              </span>
            </div>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span className="tabular-nums">{hoursPlayed}h</span>
          </div>
        </div>

        {hasAchievements && (
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{
                duration: 0.8,
                delay: 0.5 + index * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`h-full rounded-full ${isPerfect ? "bg-primary" : "bg-muted-foreground"}`}
            />
          </div>
        )}
      </div>
    </>
  );

  const tileClass =
    "group relative overflow-hidden rounded-xl border border-border/50 bg-card/30 backdrop-blur-sm transition-all hover:border-primary/30 hover:bg-card/60";

  if (blogSlug) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -4 }}
      >
        <Link href={`/games/${blogSlug}`} className={tileClass + " block"}>
          {inner}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={tileClass}
    >
      {inner}
    </motion.div>
  );
}
