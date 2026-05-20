"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface ProfileSectionProps {
  username: string;
  avatar: string;
  level: number;
  status: "online" | "offline" | "in-game" | "away";
  currentGame?: string;
  bio?: string;
}

export function ProfileSection({
  username,
  avatar,
  level,
  status,
  currentGame,
  bio,
}: ProfileSectionProps) {
  const statusColor = {
    online: "bg-emerald-500",
    offline: "bg-muted-foreground",
    "in-game": "bg-primary",
    away: "bg-amber-500",
  };

  const statusText = {
    online: "Online",
    offline: "Offline",
    "in-game": currentGame ? `Playing ${currentGame}` : "In Game",
    away: "Away",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center gap-6 sm:flex-row sm:items-start"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <div className="relative h-28 w-28 overflow-hidden rounded-2xl border border-border/50 sm:h-32 sm:w-32">
          <Image
            src={avatar}
            alt={username}
            fill
            className="object-cover"
            priority
          />
        </div>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3, delay: 0.4 }}
          className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-background ${statusColor[status]}`}
        />
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.5 }}
          className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground"
        >
          {level}
        </motion.div>
      </motion.div>

      <div className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-left">
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-3xl font-bold tracking-tight sm:text-4xl"
        >
          {username}
        </motion.h1>
        
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-2"
        >
          <span className={`h-2 w-2 rounded-full ${statusColor[status]}`} />
          <span className="text-sm text-muted-foreground">{statusText[status]}</span>
        </motion.div>

        {bio && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="max-w-md text-sm text-muted-foreground"
          >
            {bio}
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
