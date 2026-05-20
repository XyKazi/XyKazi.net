"use client";

import { motion } from "framer-motion";
import { Gamepad2, Trophy, Target, Clock } from "lucide-react";

interface StatsDisplayProps {
  totalGames: number;
  perfectGames: number;
  totalAchievements: number;
  hoursPlayed: number;
}

const stats = [
  { key: "totalGames", label: "Games", icon: Gamepad2 },
  { key: "perfectGames", label: "Perfected", icon: Trophy },
  { key: "totalAchievements", label: "Achievements", icon: Target },
  { key: "hoursPlayed", label: "Hours", icon: Clock },
] as const;

function formatNumber(num: number): string {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}k`;
  }
  return num.toString();
}

export function StatsDisplay({
  totalGames,
  perfectGames,
  totalAchievements,
  hoursPlayed,
}: StatsDisplayProps) {
  const values = { totalGames, perfectGames, totalAchievements, hoursPlayed };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
    >
      {stats.map((stat, index) => (
        <motion.div
          key={stat.key}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.4,
            delay: 0.4 + index * 0.1,
            ease: [0.22, 1, 0.36, 1],
          }}
          whileHover={{ y: -2 }}
          className="group flex flex-col gap-1 rounded-xl border border-border/50 bg-card/50 p-4 backdrop-blur-sm transition-colors hover:border-primary/30 hover:bg-card/80"
        >
          <div className="flex items-center gap-2 text-muted-foreground">
            <stat.icon className="h-4 w-4 transition-colors group-hover:text-primary" />
            <span className="text-xs uppercase tracking-wider">{stat.label}</span>
          </div>
          <span className="text-2xl font-semibold tabular-nums tracking-tight">
            {formatNumber(values[stat.key])}
          </span>
        </motion.div>
      ))}
    </motion.div>
  );
}
