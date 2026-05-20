"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionHeader } from "@/components/section-header";
import { GameTile } from "@/components/game-tile";
import type { LibraryGame } from "@/lib/steam";

type FilterType = "all" | "perfect" | "in-progress";

const filters: { label: string; value: FilterType }[] = [
  { label: "All", value: "all" },
  { label: "Perfected", value: "perfect" },
  { label: "In Progress", value: "in-progress" },
];

interface LibrarySectionProps {
  games?: LibraryGame[];
  totalGames?: number;
  perfectGames?: number;
}

export function LibrarySection({
  games,
  totalGames,
  perfectGames,
}: LibrarySectionProps) {
  const [filter, setFilter] = useState<FilterType>("all");

  const displayGames = games ?? [];
  const description =
    totalGames != null
      ? `${totalGames} games owned${perfectGames != null ? `, ${perfectGames} perfected` : ""}`
      : "Recently played games";

  const filteredGames = displayGames.filter((game) => {
    if (filter === "perfect") return game.isPerfect;
    if (filter === "in-progress") return !game.isPerfect;
    return true;
  });

  return (
    <section id="library" className="py-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeader title="Game Library" description={description} />

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-6 flex gap-1 rounded-lg bg-secondary p-1"
          >
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`relative rounded-md px-3 py-1.5 text-sm transition-colors ${
                  filter === f.value
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {filter === f.value && (
                  <motion.div
                    layoutId="activeFilter"
                    className="absolute inset-0 rounded-md bg-card"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <span className="relative z-10">{f.label}</span>
              </button>
            ))}
          </motion.div>
        </div>

        <motion.div
          layout
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredGames.map((game, index) => (
              <GameTile key={game.id} {...game} index={index} />
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredGames.length === 0 && (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No games to show.
          </p>
        )}
      </div>
    </section>
  );
}
