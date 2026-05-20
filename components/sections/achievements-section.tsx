"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionHeader } from "@/components/section-header";
import { AchievementCard } from "@/components/achievement-card";
import { AchievementGridTile } from "@/components/achievement-grid-tile";
import type { RecentAchievement } from "@/lib/steam";

interface AchievementsSectionProps {
  achievements?: RecentAchievement[];
  allAchievements?: RecentAchievement[];
}

export function AchievementsSection({
  achievements = [],
  allAchievements = [],
}: AchievementsSectionProps) {
  const [showAll, setShowAll] = useState(false);

  const displayed = showAll ? allAchievements : achievements;
  const hasMore = allAchievements.length > achievements.length;

  return (
    <section id="achievements" className="border-t border-border/50 bg-card/20 py-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeader
            title="Recent Achievements"
            description={
              showAll
                ? `Showing all ${allAchievements.length} recently unlocked`
                : `${achievements.length} most recent unlocks`
            }
          />

          {hasMore && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setShowAll((v) => !v)}
              className="mb-6 shrink-0 rounded-lg border border-border/50 bg-card/50 px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-card hover:text-foreground"
            >
              {showAll
                ? "Show less"
                : `Show all ${allAchievements.length} achievements`}
            </motion.button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {showAll ? (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-3 gap-5 sm:grid-cols-4 sm:gap-6 lg:grid-cols-5 lg:gap-8 xl:grid-cols-6"
            >
              {displayed.map((achievement, index) => (
                <AchievementGridTile
                  key={achievement.id}
                  name={achievement.name}
                  description={achievement.description}
                  icon={achievement.icon}
                  rarity={achievement.rarity}
                  index={index}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1"
            >
              {displayed.map((achievement, index) => (
                <AchievementCard
                  key={achievement.id}
                  name={achievement.name}
                  description={achievement.description}
                  icon={achievement.icon}
                  game={achievement.game}
                  rarity={achievement.rarity}
                  unlockedAt={achievement.unlockedAt}
                  index={index}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
