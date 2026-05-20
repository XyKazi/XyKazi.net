import { cache } from "react";

import { FALLBACK_SHOWCASE_HEADER_IMAGE } from "@/lib/showcase-assets";

const STEAM_ID = "76561199477381587";
const API_BASE = "https://api.steampowered.com";

// ─── Raw API types ───────────────────────────────────────────────────────────

interface RawPlayerSummary {
  steamid: string;
  personaname: string;
  avatarfull: string;
  personastate: number;
  gameextrainfo?: string;
  gameid?: string;
}

interface RawOwnedGame {
  appid: number;
  name: string;
  playtime_forever: number;
  img_icon_url: string;
  has_community_visible_stats: boolean;
  playtime_2weeks?: number;
  rtime_last_played?: number;
}

interface RawPlayerAchievement {
  apiname: string;
  achieved: number;
  unlocktime: number;
  name?: string;
  description?: string;
}

interface RawSchemaAchievement {
  name: string;
  displayName: string;
  hidden: number;
  description?: string;
  icon: string;
  icongray: string;
}

interface RawGlobalAchievementPct {
  name: string;
  percent: number;
}

// ─── Public output types ─────────────────────────────────────────────────────

export interface RecentAchievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  game: string;
  rarity: number;
  unlockedAt: string;
}

export interface LibraryGame {
  id: string;
  name: string;
  coverImage: string;
  achievementsEarned: number;
  totalAchievements: number;
  hoursPlayed: number;
  isPerfect: boolean;
  blogSlug?: string;
}

export interface GameAchievement {
  apiname: string;
  name: string;
  description: string;
  icon: string;
  icongray: string;
  achieved: boolean;
  unlocktime: number;
  rarity: number;
}

export interface GameDetail {
  appid: number;
  name: string;
  coverImage: string;
  hoursPlayed: number;
  achievementsEarned: number;
  totalAchievements: number;
  isPerfect: boolean;
  achievements: GameAchievement[];
}

export type PlayerStatus = "online" | "offline" | "in-game" | "away";

export interface SteamProfile {
  username: string;
  avatar: string;
  level: number;
  status: PlayerStatus;
  currentGame?: string;
  /** Steam app id while in-game (from GetPlayerSummaries). */
  currentGameAppId?: string;
  bio?: string;
}

/** Slim achievement rows for spotlight cards */
export interface SpotlightAchievementPreview {
  name: string;
  description: string;
  icon: string;
  icongray: string;
  achieved: boolean;
  rarity: number;
}

/** Featured game + optional live Steam session card data */
export interface GameSpotlightPayload {
  appid?: number;
  name: string;
  coverImage: string;
  hoursPlayed: number;
  achievementsEarned: number;
  totalAchievements: number;
  isPerfect: boolean;
  achievementsPreview: SpotlightAchievementPreview[];
  /** No Steam stats yet (e.g. unreleased title — use env display name). */
  isPlaceholder?: boolean;
  /** Same title as FEATURED_GAME_APP_ID while Steam reports in-game */
  liveOnSteam?: boolean;
}

export interface SteamStats {
  totalGames: number;
  perfectGames: number;
  totalAchievements: number;
  hoursPlayed: number;
}

export interface SteamData {
  profile: SteamProfile;
  stats: SteamStats;
  recentAchievements: RecentAchievement[];
  allRecentAchievements: RecentAchievement[];
  library: LibraryGame[];
  completionRings: {
    overallCompletion: number;
    perfectRate: number;
    recentCompletion: number;
  };
  /** Spotlight card(s): env FEATURED_GAME_* + optional live Steam session */
  gameSpotlights?: {
    featured: GameSpotlightPayload | null;
    liveSteam: GameSpotlightPayload | null;
  };
}

// ─── Fetch helpers ───────────────────────────────────────────────────────────

async function steamFetch<T>(
  path: string,
  params: Record<string, string> = {},
  /** Cache TTL in seconds. Static data (schema, globals) can be 24 h. */
  revalidate = 300
): Promise<T> {
  const key = process.env.STEAM_API_KEY;
  if (!key) throw new Error("STEAM_API_KEY is not set");

  const url = new URL(`${API_BASE}${path}`);
  url.searchParams.set("key", key);
  url.searchParams.set("format", "json");
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  const res = await fetch(url.toString(), { next: { revalidate } });
  if (!res.ok) throw new Error(`Steam API ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

async function tryFetch<T>(
  path: string,
  params: Record<string, string>,
  fallback: T,
  revalidate = 300
): Promise<T> {
  try {
    return await steamFetch<T>(path, params);
  } catch {
    return fallback;
  }
}

// ─── Individual API calls ─────────────────────────────────────────────────────
// TTLs: player status = 60 s, game lists = 1 h, static metadata = 24 h

async function fetchPlayerSummary(): Promise<RawPlayerSummary | null> {
  const data = await tryFetch<{ response: { players: RawPlayerSummary[] } }>(
    "/ISteamUser/GetPlayerSummaries/v2/",
    { steamids: STEAM_ID },
    { response: { players: [] } },
    60 // status can change every minute
  );
  return data.response.players[0] ?? null;
}

async function fetchOwnedGames(): Promise<{
  game_count: number;
  games: RawOwnedGame[];
}> {
  const data = await tryFetch<{
    response: { game_count: number; games: RawOwnedGame[] };
  }>(
    "/IPlayerService/GetOwnedGames/v1/",
    {
      steamid: STEAM_ID,
      include_appinfo: "1",
      include_played_free_games: "1",
    },
    { response: { game_count: 0, games: [] } },
    3600 // new games added rarely
  );
  return data.response;
}

async function fetchRecentlyPlayed(): Promise<RawOwnedGame[]> {
  const data = await tryFetch<{
    response: { total_count: number; games: RawOwnedGame[] };
  }>(
    "/IPlayerService/GetRecentlyPlayedGames/v1/",
    { steamid: STEAM_ID, count: "10" },
    { response: { total_count: 0, games: [] } }
  );
  return data.response.games ?? [];
}

async function fetchSteamLevel(): Promise<number> {
  const data = await tryFetch<{ response: { player_level: number } }>(
    "/IPlayerService/GetSteamLevel/v1/",
    { steamid: STEAM_ID },
    { response: { player_level: 0 } },
    3600 // level changes rarely
  );
  return data.response.player_level;
}

async function fetchPlayerAchievements(appid: number): Promise<{
  gameName: string;
  achievements: RawPlayerAchievement[];
} | null> {
  try {
    const data = await steamFetch<{
      playerstats: {
        gameName: string;
        achievements: RawPlayerAchievement[];
        success: boolean;
      };
    }>("/ISteamUserStats/GetPlayerAchievements/v1/", {
      steamid: STEAM_ID,
      appid: String(appid),
      l: "en",
    });
    if (!data.playerstats.success) return null;
    return {
      gameName: data.playerstats.gameName,
      achievements: data.playerstats.achievements ?? [],
    };
  } catch {
    return null;
  }
}

async function fetchSchemaAchievements(
  appid: number
): Promise<RawSchemaAchievement[]> {
  try {
    const data = await steamFetch<{
      game: {
        availableGameStats?: {
          achievements?: RawSchemaAchievement[];
        };
      };
    }>(
      "/ISteamUserStats/GetSchemaForGame/v2/",
      { appid: String(appid), l: "english" },
      86400 // schema never changes
    );
    return data.game.availableGameStats?.achievements ?? [];
  } catch {
    return [];
  }
}

async function fetchGlobalAchievementPcts(
  appid: number
): Promise<Map<string, number>> {
  try {
    const data = await steamFetch<{
      achievementpercentages: { achievements: RawGlobalAchievementPct[] };
    }>(
      "/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/",
      { gameid: String(appid) },
      86400 // global stats change slowly
    );
    return new Map(
      (data.achievementpercentages.achievements ?? []).map((a) => [
        a.name.toLowerCase(),
        a.percent,
      ])
    );
  } catch {
    return new Map();
  }
}

// ─── Per-game aggregation ────────────────────────────────────────────────────

interface GameAchievementData {
  achievementsEarned: number;
  totalAchievements: number;
  isPerfect: boolean;
  recentUnlocked: Array<{
    apiname: string;
    name: string;
    description: string;
    icon: string;
    rarity: number;
    unlocktime: number;
  }>;
}

/**
 * Lightweight variant — only calls GetPlayerAchievements (1 call instead of 3).
 * Used for older/rarely-played games where we only need the progress bar counts.
 */
async function buildBasicAchievementData(
  appid: number
): Promise<GameAchievementData | null> {
  const playerAch = await fetchPlayerAchievements(appid);
  if (!playerAch) return null;

  const unlocked = playerAch.achievements.filter((a) => a.achieved === 1);
  const total = playerAch.achievements.length;

  return {
    achievementsEarned: unlocked.length,
    totalAchievements: total,
    isPerfect: total > 0 && unlocked.length === total,
    recentUnlocked: [],
  };
}

async function buildGameAchievementData(
  appid: number
): Promise<GameAchievementData | null> {
  const [playerAch, schemaAch, globalPcts] = await Promise.all([
    fetchPlayerAchievements(appid),
    fetchSchemaAchievements(appid),
    fetchGlobalAchievementPcts(appid),
  ]);

  if (!playerAch) return null;

  const schemaMap = new Map(schemaAch.map((s) => [s.name, s]));
  const unlocked = playerAch.achievements.filter((a) => a.achieved === 1);
  const total = playerAch.achievements.length;

  const recentUnlocked = unlocked
    .sort((a, b) => b.unlocktime - a.unlocktime)
    .slice(0, 10)
    .map((a) => {
      const schema = schemaMap.get(a.apiname);
      const rarity =
        globalPcts.get(a.apiname.toLowerCase()) ??
        globalPcts.get(a.apiname) ??
        50;
      return {
        apiname: a.apiname,
        name: a.name ?? schema?.displayName ?? a.apiname,
        description: a.description ?? schema?.description ?? "",
        icon: schema?.icon ?? "",
        rarity: Math.round(rarity * 10) / 10,
        unlocktime: a.unlocktime,
      };
    })
    .filter((a) => a.icon);

  return {
    achievementsEarned: unlocked.length,
    totalAchievements: total,
    isPerfect: total > 0 && unlocked.length === total,
    recentUnlocked,
  };
}

// ─── Utilities ───────────────────────────────────────────────────────────────

function formatUnlockTime(unlocktime: number): string {
  const diff = Date.now() / 1000 - unlocktime;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 2) return "Yesterday";
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} days ago`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400 / 7)} weeks ago`;
  return `${Math.floor(diff / 86400 / 30)} months ago`;
}

function resolveStatus(
  personastate: number,
  gameextrainfo?: string
): { status: PlayerStatus; currentGame?: string } {
  if (gameextrainfo) return { status: "in-game", currentGame: gameextrainfo };
  if (personastate === 1 || personastate === 2) return { status: "online" };
  if (personastate === 3 || personastate === 4) return { status: "away" };
  return { status: "offline" };
}

function gameCoverUrl(appid: number): string {
  return `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/library_600x900.jpg`;
}

/** Schema achievement icons are filenames — resolve to CDN URLs */
function achievementIconUrl(appid: number, iconFilename: string): string {
  if (!iconFilename?.trim()) return "";
  if (iconFilename.startsWith("http")) return iconFilename;
  return `https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/${appid}/${iconFilename}`;
}

export function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/**
 * Runs `tasks` with at most `limit` promises in flight at once.
 * Keeps order stable and never throws — failed tasks resolve to null.
 */
async function withConcurrency<T>(
  tasks: Array<() => Promise<T | null>>,
  limit: number
): Promise<(T | null)[]> {
  const results: (T | null)[] = Array(tasks.length).fill(null);
  let cursor = 0;

  async function worker() {
    while (cursor < tasks.length) {
      const idx = cursor++;
      try {
        results[idx] = await tasks[idx]();
      } catch {
        results[idx] = null;
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, tasks.length) }, worker)
  );
  return results;
}

function parsePositiveAppId(raw: string | undefined | null): number | null {
  if (raw == null || raw === "") return null;
  const n = Number.parseInt(String(raw).trim(), 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Spotlight card driven only by FEATURED_GAME_* env (no Steam merge).
 * Used when Steam API fails or spotlights weren’t built — keeps the showcase visible.
 *
 * Default title is Forza Horizon 6 until you set FEATURED_GAME_DISPLAY_NAME or
 * SHOWCASE_HIDE_DEFAULT=true (then nothing shows unless env is set).
 */
export function getEnvFeaturedSpotlight(): GameSpotlightPayload | null {
  const hideDemo =
    process.env.SHOWCASE_HIDE_DEFAULT === "true" ||
    process.env.SHOWCASE_HIDE_DEFAULT === "1";

  const displayNameRaw = process.env.FEATURED_GAME_DISPLAY_NAME?.trim();
  const appId = parsePositiveAppId(process.env.FEATURED_GAME_APP_ID ?? null);
  const envCover = process.env.FEATURED_GAME_COVER_URL?.trim();

  const displayName =
    displayNameRaw ||
    (!hideDemo && appId == null ? "Forza Horizon 6" : "");

  if (!displayName && appId == null) return null;

  const name = displayName || `Steam App ${appId}`;
  let cover =
    envCover || (appId != null ? gameCoverUrl(appId) : "");
  if (!cover.trim()) {
    cover = FALLBACK_SHOWCASE_HEADER_IMAGE;
  }

  return {
    appid: appId ?? undefined,
    name,
    coverImage: cover,
    hoursPlayed: 0,
    achievementsEarned: 0,
    totalAchievements: 0,
    isPerfect: false,
    achievementsPreview: [],
    isPlaceholder: true,
  };
}

function mapAchievementToSpotlight(
  a: GameAchievement,
  appid: number
): SpotlightAchievementPreview {
  return {
    name: a.name,
    description: a.description,
    icon: achievementIconUrl(appid, a.icon),
    icongray: achievementIconUrl(appid, a.icongray || a.icon),
    achieved: a.achieved,
    rarity: a.rarity,
  };
}

function toSpotlightPayload(
  detail: GameDetail,
  extras?: Partial<GameSpotlightPayload>
): GameSpotlightPayload {
  const unlocked = detail.achievements
    .filter((a) => a.achieved)
    .sort((a, b) => b.unlocktime - a.unlocktime)
    .slice(0, 10)
    .map((a) => mapAchievementToSpotlight(a, detail.appid));
  const locked = detail.achievements
    .filter((a) => !a.achieved)
    .sort((a, b) => a.rarity - b.rarity)
    .slice(0, 8)
    .map((a) => mapAchievementToSpotlight(a, detail.appid));

  return {
    appid: detail.appid,
    name: detail.name,
    coverImage: detail.coverImage,
    hoursPlayed: detail.hoursPlayed,
    achievementsEarned: detail.achievementsEarned,
    totalAchievements: detail.totalAchievements,
    isPerfect: detail.isPerfect,
    achievementsPreview: [...unlocked, ...locked],
    ...extras,
  };
}

async function buildGameDetailCore(
  appid: number,
  ownedMeta?: RawOwnedGame
): Promise<GameDetail | null> {
  try {
    const [playerAch, schemaAch, globalPcts] = await Promise.all([
      fetchPlayerAchievements(appid),
      fetchSchemaAchievements(appid),
      fetchGlobalAchievementPcts(appid),
    ]);

    if (!playerAch) return null;

    const schemaMap = new Map(schemaAch.map((s) => [s.name, s]));
    const rawAchievements = playerAch.achievements ?? [];

    const achievements: GameAchievement[] = rawAchievements.map((a) => {
      const schema = schemaMap.get(a.apiname);
      const rarity =
        globalPcts.get(a.apiname.toLowerCase()) ??
        globalPcts.get(a.apiname) ??
        50;
      return {
        apiname: a.apiname,
        name: a.name ?? schema?.displayName ?? a.apiname,
        description: a.description ?? schema?.description ?? "",
        icon: achievementIconUrl(appid, schema?.icon ?? ""),
        icongray: achievementIconUrl(appid, schema?.icongray ?? ""),
        achieved: a.achieved === 1,
        unlocktime: a.unlocktime,
        rarity: Math.round(rarity * 10) / 10,
      };
    }).sort((a, b) => {
      if (a.achieved && !b.achieved) return -1;
      if (!a.achieved && b.achieved) return 1;
      if (a.achieved && b.achieved) return b.unlocktime - a.unlocktime;
      return a.rarity - b.rarity;
    });

    const earned = achievements.filter((x) => x.achieved).length;
    const total = achievements.length;
    const name = ownedMeta?.name ?? playerAch.gameName ?? `App ${appid}`;
    const hoursPlayed = ownedMeta
      ? Math.round(ownedMeta.playtime_forever / 60)
      : 0;

    return {
      appid,
      name,
      coverImage: gameCoverUrl(appid),
      hoursPlayed,
      achievementsEarned: earned,
      totalAchievements: total,
      isPerfect: total > 0 && earned === total,
      achievements,
    };
  } catch {
    return null;
  }
}

async function buildGameSpotlights(opts: {
  summary: RawPlayerSummary | null;
  ownedGames: RawOwnedGame[];
  /** Precomputed from summary */
  status: PlayerStatus;
}): Promise<{
  featured: GameSpotlightPayload | null;
  liveSteam: GameSpotlightPayload | null;
}> {
  const { summary, ownedGames, status } = opts;

  const featuredAppId = parsePositiveAppId(process.env.FEATURED_GAME_APP_ID);
  const displayNameFallback =
    process.env.FEATURED_GAME_DISPLAY_NAME?.trim() || "";

  let liveAppId: number | null = null;
  if (status === "in-game" && summary?.gameid) {
    liveAppId = parsePositiveAppId(summary.gameid);
  }

  const cache = new Map<number, GameDetail | null>();

  async function loadDetail(appid: number): Promise<GameDetail | null> {
    if (cache.has(appid)) return cache.get(appid)!;
    const meta = ownedGames.find((g) => g.appid === appid);
    const detail = await buildGameDetailCore(appid, meta);
    cache.set(appid, detail);
    return detail;
  }

  const placeholderFeatured = (): GameSpotlightPayload => {
    const envCover = process.env.FEATURED_GAME_COVER_URL?.trim();
    let cover =
      envCover || (featuredAppId ? gameCoverUrl(featuredAppId) : "");
    if (!cover.trim()) {
      cover = FALLBACK_SHOWCASE_HEADER_IMAGE;
    }
    return {
      appid: featuredAppId ?? undefined,
      name: displayNameFallback || "Featured game",
      coverImage: cover,
      hoursPlayed: 0,
      achievementsEarned: 0,
      totalAchievements: 0,
      isPerfect: false,
      achievementsPreview: [],
      isPlaceholder: true,
    };
  };

  let featured: GameSpotlightPayload | null = null;
  let liveSteam: GameSpotlightPayload | null = null;

  if (featuredAppId && liveAppId === featuredAppId) {
    const d = await loadDetail(featuredAppId);
    featured = d
      ? toSpotlightPayload(d, { liveOnSteam: true })
      : displayNameFallback
        ? placeholderFeatured()
        : null;
    liveSteam = null;
  } else {
    if (featuredAppId) {
      const d = await loadDetail(featuredAppId);
      featured = d
        ? toSpotlightPayload(d)
        : displayNameFallback
          ? placeholderFeatured()
          : null;
    } else if (displayNameFallback) {
      featured = placeholderFeatured();
    }

    if (liveAppId && liveAppId !== featuredAppId) {
      const d = await loadDetail(liveAppId);
      liveSteam = d ? toSpotlightPayload(d, { liveOnSteam: true }) : null;
    }
  }

  return { featured, liveSteam };
}

// ─── Main export ─────────────────────────────────────────────────────────────
// Wrapped with React cache() so multiple server components calling this within
// one request share the same promise — no duplicate work.

export const getSteamData = cache(async (): Promise<SteamData | null> => {
  if (!process.env.STEAM_API_KEY) {
    console.warn("STEAM_API_KEY is not set — Steam data unavailable");
    return null;
  }

  try {
    const [summary, owned, level] = await Promise.all([
      fetchPlayerSummary(),
      fetchOwnedGames(),
      fetchSteamLevel(),
    ]);

    // Sort ALL owned games by most recently played first
    const allGamesSorted = [...(owned.games ?? [])].sort(
      (a, b) => (b.rtime_last_played ?? 0) - (a.rtime_last_played ?? 0)
    );

    const gamesForAch = allGamesSorted.filter(
      (g) => g.has_community_visible_stats
    );

    // Top 10 recently-played games → full data (schema + global %) for the
    // achievements section display (icons, rarity). Concurrency-limited since
    // each game spawns 3 internal API calls.
    const recentGamesForFull = gamesForAch.slice(0, 10);
    // Remaining games → basic data (player achievements only, 1 call each).
    // All run in parallel — single HTTP request per game, Steam handles it fine.
    const olderGames = gamesForAch.slice(10);

    const [fullResults, basicResults] = await Promise.all([
      withConcurrency(
        recentGamesForFull.map((g) => () => buildGameAchievementData(g.appid)),
        10
      ),
      Promise.all(olderGames.map((g) => buildBasicAchievementData(g.appid))),
    ]);

    // Build a lookup so any game in the library can get its achievement data
    // Unified lookup: full results for recent games, basic for the rest
    const achByAppId = new Map<number, GameAchievementData>();
    recentGamesForFull.forEach((g, i) => {
      if (fullResults[i]) achByAppId.set(g.appid, fullResults[i]!);
    });
    olderGames.forEach((g, i) => {
      if (basicResults[i]) achByAppId.set(g.appid, basicResults[i]!);
    });

    // All results combined for aggregate stats
    const allAchResults = [...fullResults, ...basicResults];

    // Library: ALL owned games sorted by most recently played, with blog slugs
    const { getAvailableBlogs } = await import("@/lib/blogs");
    const availableBlogs = new Set(getAvailableBlogs());

    const library: LibraryGame[] = allGamesSorted.map((game) => {
      const ach = achByAppId.get(game.appid);
      const slug = toSlug(game.name);
      return {
        id: String(game.appid),
        name: game.name,
        coverImage: gameCoverUrl(game.appid),
        achievementsEarned: ach?.achievementsEarned ?? 0,
        totalAchievements: ach?.totalAchievements ?? 0,
        hoursPlayed: Math.round(game.playtime_forever / 60),
        isPerfect: ach?.isPerfect ?? false,
        blogSlug: availableBlogs.has(slug) ? slug : undefined,
      };
    });

    // Recent achievements only come from full-detail results (they have icons + rarity)
    const allUnlocked: Array<{
      gameName: string;
      apiname: string;
      name: string;
      description: string;
      icon: string;
      rarity: number;
      unlocktime: number;
    }> = [];

    for (let i = 0; i < recentGamesForFull.length; i++) {
      const ach = fullResults[i];
      if (!ach) continue;
      for (const u of ach.recentUnlocked) {
        allUnlocked.push({ gameName: recentGamesForFull[i].name, ...u });
      }
    }

    const sortedUnlocked = allUnlocked.sort((a, b) => b.unlocktime - a.unlocktime);

    const toRecentAchievement = (a: (typeof sortedUnlocked)[0]): RecentAchievement => ({
      id: `${a.gameName}-${a.apiname}`,
      name: a.name,
      description: a.description,
      icon: a.icon,
      game: a.gameName,
      rarity: a.rarity,
      unlockedAt: formatUnlockTime(a.unlocktime),
    });

    const recentAchievements = sortedUnlocked.slice(0, 5).map(toRecentAchievement);
    const allRecentAchievements = sortedUnlocked.map(toRecentAchievement);

    // Stats across ALL games
    const totalHoursPlayed = Math.round(
      (owned.games ?? []).reduce((s, g) => s + g.playtime_forever, 0) / 60
    );
    const totalAchievements = allAchResults.reduce(
      (s, a) => s + (a?.achievementsEarned ?? 0),
      0
    );
    const perfectGames = allAchResults.filter((a) => a?.isPerfect).length;

    // Completion rings
    const gamesWithAch = allAchResults.filter(
      (a): a is GameAchievementData => !!a && a.totalAchievements > 0
    );
    const avgCompletion =
      gamesWithAch.length > 0
        ? Math.round(
            gamesWithAch.reduce(
              (s, a) => s + (a.achievementsEarned / a.totalAchievements) * 100,
              0
            ) / gamesWithAch.length
          )
        : 0;
    const perfectRate =
      gamesWithAch.length > 0
        ? Math.round((perfectGames / gamesWithAch.length) * 100)
        : 0;
    // Recent completion from the 10 most recently played games with stats
    const recentGamesWithAch = library
      .slice(0, 10)
      .filter((g) => g.totalAchievements > 0);
    const recentCompletion =
      recentGamesWithAch.length > 0
        ? Math.round(
            recentGamesWithAch.reduce(
              (s, g) =>
                s + (g.achievementsEarned / g.totalAchievements) * 100,
              0
            ) / recentGamesWithAch.length
          )
        : 0;

    const { status, currentGame } = resolveStatus(
      summary?.personastate ?? 0,
      summary?.gameextrainfo
    );

    const gameSpotlights = await buildGameSpotlights({
      summary,
      ownedGames: owned.games ?? [],
      status,
    });

    return {
      profile: {
        username: summary?.personaname ?? "Steam User",
        avatar: summary?.avatarfull ?? "",
        level,
        status,
        currentGame,
        currentGameAppId: summary?.gameid,
      },
      stats: {
        totalGames: owned.game_count,
        perfectGames,
        totalAchievements,
        hoursPlayed: totalHoursPlayed,
      },
      recentAchievements,
      allRecentAchievements,
      library,
      completionRings: {
        overallCompletion: avgCompletion,
        perfectRate,
        recentCompletion,
      },
      gameSpotlights,
    };
  } catch (err) {
    console.error("getSteamData failed:", err);
    return null;
  }
});

// ─── Per-game detail page ────────────────────────────────────────────────────

export async function getSteamGameDetail(
  slug: string
): Promise<GameDetail | null> {
  if (!process.env.STEAM_API_KEY) return null;

  try {
    const owned = await fetchOwnedGames();
    const game = owned.games?.find((g) => toSlug(g.name) === slug);
    if (!game) return null;
    return buildGameDetailCore(game.appid, game);
  } catch (err) {
    console.error("getSteamGameDetail failed:", err);
    return null;
  }
}
