"use client";

import { HeroScene } from "@/components/hero-scene";
import { ProfileSection } from "@/components/profile-section";
import { StatsDisplay } from "@/components/stats-display";
import { CompletionRing } from "@/components/completion-ring";
import { motion } from "framer-motion";
import type { SteamData } from "@/lib/steam";

const FALLBACK_PROFILE = {
  username: "Kazi",
  avatar: "https://avatars.steamstatic.com/b5bd56c1aa4644a474a2e4972be27ef9e82e517e_full.jpg",
  level: 40,
  status: "offline" as const,
  currentGame: undefined,
  bio: undefined,
};

const FALLBACK_STATS = {
  totalGames: 84,
  perfectGames: 13,
  totalAchievements: 1056,
  hoursPlayed: 0,
};

const FALLBACK_RINGS = {
  overallCompletion: 34,
  perfectRate: 15,
  recentCompletion: 0,
};

interface HeroSectionProps {
  steamData: SteamData | null;
}

export function HeroSection({ steamData }: HeroSectionProps) {
  const profile = steamData?.profile ?? FALLBACK_PROFILE;
  const stats = steamData?.stats ?? FALLBACK_STATS;
  const rings = steamData?.completionRings ?? FALLBACK_RINGS;

  return (
    <section
      id="profile"
      className="relative isolate min-h-screen overflow-hidden pt-14"
    >
      {/* z-0 keeps WebGL above the page chrome without negative stacking (which can paint behind <html>) */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <HeroScene />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-5xl flex-col justify-center px-4 py-16">
        <div className="space-y-10">
          <ProfileSection
            username={profile.username}
            avatar={profile.avatar}
            level={profile.level}
            status={profile.status}
            currentGame={profile.currentGame}
            bio={profile.bio}
          />

          <StatsDisplay
            totalGames={stats.totalGames}
            perfectGames={stats.perfectGames}
            totalAchievements={stats.totalAchievements}
            hoursPlayed={stats.hoursPlayed}
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center justify-center gap-8 rounded-xl border border-border/50 bg-card/30 p-6 backdrop-blur-sm sm:justify-between"
          >
            <CompletionRing
              percentage={rings.overallCompletion}
              label="Avg. Completion"
              sublabel="Recent games"
              size={100}
            />
            <CompletionRing
              percentage={rings.perfectRate}
              label="Perfect Rate"
              sublabel={`${stats.perfectGames} perfected`}
              size={100}
            />
            <CompletionRing
              percentage={rings.recentCompletion}
              label="Recent Activity"
              sublabel="Last 2 weeks"
              size={100}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
