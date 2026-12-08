export type TelegramMediaType = "photo" | "video";

export interface TelegramGalleryItem {
  postId: number;
  type: TelegramMediaType;
  duration: string | null;
  aspectRatio: string;
  caption: string | null;
  date: string | null;
}

export interface TelegramChannelData {
  handle: string;
  title: string;
  subtitle: string;
  tag: string;
  url: string;
  counts: {
    total: number;
    photos: number;
    videos: number;
  };
  items: TelegramGalleryItem[];
}

export interface TelegramGalleryIndex {
  generatedAt: string;
  channels: TelegramChannelData[];
}

/**
 * Strict display order across /creations and the homepage teaser:
 * 01 Minima Maxima -> 02 Brutalist Architecture -> 03 Surreal Cubes
 */
export const CHANNEL_DISPLAY_ORDER = [
  "MinimaMaxima",
  "BrutalistArchitecture",
  "SurrealCubes",
] as const;

/**
 * Defensive data-layer exclusions so excluded posts never appear in grids,
 * totals, or lightbox navigation even before a fresh sync run.
 */
const EXCLUDED_POSTS_BY_CHANNEL: Record<string, ReadonlySet<number>> = {
  brutalistarchitecture: new Set<number>([330, 331]),
};

export function normalizeGalleryChannels(
  rawChannels: TelegramChannelData[],
): TelegramChannelData[] {
  const orderMap = new Map<string, number>(
    CHANNEL_DISPLAY_ORDER.map((handle, index) => [handle.toLowerCase(), index]),
  );

  return [...rawChannels]
    .sort((a, b) => {
      const rankA = orderMap.get(a.handle.toLowerCase()) ?? 99;
      const rankB = orderMap.get(b.handle.toLowerCase()) ?? 99;
      return rankA - rankB;
    })
    .map((channel) => {
      const excluded = EXCLUDED_POSTS_BY_CHANNEL[channel.handle.toLowerCase()];
      const filteredItems = excluded
        ? channel.items.filter((item) => !excluded.has(item.postId))
        : channel.items;

      const photos = filteredItems.filter((item) => item.type === "photo").length;
      const videos = filteredItems.length - photos;

      return {
        ...channel,
        counts: {
          total: filteredItems.length,
          photos,
          videos,
        },
        items: filteredItems,
      };
    });
}

// Cache-busting version query param so browsers and edge caches bypass stale v1 album items.
const MEDIA_CACHE_VERSION = "2";

/**
 * Builds the media URL for a Telegram channel post.
 * - If NEXT_PUBLIC_TG_WORKER_URL is configured (e.g. https://media.abstrogfx.com),
 *   routes directly to `${workerBase}/${mode}/${channel}/${postId}?v=2`.
 * - Otherwise falls back to `/api/tg-media?mode=...&channel=...&id=...&v=2`.
 */
export function getTelegramMediaUrl(
  mode: "thumb" | "full",
  channel: string,
  postId: number,
): string {
  const workerBase = process.env.NEXT_PUBLIC_TG_WORKER_URL?.trim().replace(/\/+$/, "");
  if (workerBase) {
    return `${workerBase}/${mode}/${encodeURIComponent(channel)}/${postId}?v=${MEDIA_CACHE_VERSION}`;
  }
  return `/api/tg-media?mode=${mode}&channel=${encodeURIComponent(channel)}&id=${postId}&v=${MEDIA_CACHE_VERSION}`;
}
