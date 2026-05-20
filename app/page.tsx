import { Suspense } from "react";
import { Header } from "@/components/header";
import { HeroSection } from "@/components/sections/hero-section";
import { AchievementsSection } from "@/components/sections/achievements-section";
import { LibrarySection } from "@/components/sections/library-section";
import { PageSkeleton } from "@/components/page-skeleton";
import { GameSpotlightCards } from "@/components/game-spotlight-cards";
import { getSteamData, getEnvFeaturedSpotlight } from "@/lib/steam";

async function PageContent() {
  const steamData = await getSteamData();

  const featured =
    steamData?.gameSpotlights?.featured ?? getEnvFeaturedSpotlight();
  const liveSteam = steamData?.gameSpotlights?.liveSteam ?? null;
  const hasShowcase = Boolean(featured || liveSteam);

  return (
    <main>
      <HeroSection steamData={steamData} />

      {hasShowcase ? (
        <section
          aria-label="Game showcase"
          className="w-full border-t border-primary/20 bg-card/35 py-10 md:py-14"
        >
          <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16">
            <GameSpotlightCards featured={featured} liveSteam={liveSteam} />
          </div>
        </section>
      ) : null}

      <AchievementsSection
        achievements={steamData?.recentAchievements}
        allAchievements={steamData?.allRecentAchievements}
      />
      <LibrarySection
        games={steamData?.library}
        totalGames={steamData?.stats.totalGames}
        perfectGames={steamData?.stats.perfectGames}
      />
    </main>
  );
}

export default function Page() {
  return (
    <div className="min-h-screen">
      {/* Header renders immediately — no data dependency */}
      <Header />

      {/* Suspense streams the skeleton to the browser right away, then swaps
          in the real content once all Steam API calls resolve. */}
      <Suspense fallback={<PageSkeleton />}>
        <PageContent />
      </Suspense>

      <footer className="border-t border-border/50 py-8">
        <div className="mx-auto max-w-5xl px-4 text-center text-xs text-muted-foreground">
          Data synced from Steam. Not affiliated with Valve Corporation.
        </div>
      </footer>
    </div>
  );
}
