"use client";

import Image from "next/image";
import { motion } from "framer-motion";

interface AchievementGridTileProps {
  name: string;
  description: string;
  icon: string;
  rarity: number;
  index: number;
}

export function AchievementGridTile({
  name,
  description,
  icon,
  rarity,
  index,
}: AchievementGridTileProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.25,
        delay: Math.min(index * 0.015, 0.45),
        ease: [0.22, 1, 0.36, 1],
      }}
      tabIndex={0}
      className="group relative aspect-square overflow-hidden rounded-2xl border border-border/50 bg-card/30 outline-none ring-offset-background transition-shadow hover:border-primary/25 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      {/* Full-bleed achievement artwork */}
      <Image
        src={icon}
        alt=""
        fill
        sizes="(max-width: 640px) 28vw, (max-width: 1024px) 18vw, 160px"
        className="object-cover transition-transform duration-[420ms] ease-out group-hover:scale-[1.06] group-focus-within:scale-[1.06]"
      />

      {/* Hover / focus: bottom fade on image, then title → description → % (below fade band, full width) */}
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 group-focus-within:opacity-100">
        {/* Strong fade anchored to bottom of image */}
        <div
          className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-background via-background/90 to-transparent"
          aria-hidden
        />

        <div className="absolute inset-x-0 bottom-0 flex flex-col px-3 pb-3 pt-14 text-left">
          <p className="line-clamp-2 text-[13px] font-bold leading-snug tracking-tight text-foreground drop-shadow-sm">
            {name}
          </p>
          <p className="mt-2 line-clamp-4 text-[11px] leading-relaxed text-muted-foreground">
            {description || "No description."}
          </p>
          <p className="mt-2 text-[11px] tabular-nums font-semibold text-primary">
            {rarity}% of players
          </p>
        </div>
      </div>
    </motion.div>
  );
}
