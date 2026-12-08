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
 * Builds the media URL for a Telegram channel post.
 * - If NEXT_PUBLIC_TG_WORKER_URL is configured (e.g. https://media.abstrogfx.com),
 *   routes directly to `${workerBase}/${mode}/${channel}/${postId}`.
 * - Otherwise falls back to `/api/tg-media?mode=...&channel=...&id=...`, which
 *   is served by Next.js in local dev and by Cloudflare Pages Functions in prod.
 */
export function getTelegramMediaUrl(
  mode: "thumb" | "full",
  channel: string,
  postId: number,
): string {
  const workerBase = process.env.NEXT_PUBLIC_TG_WORKER_URL?.trim().replace(/\/+$/, "");
  if (workerBase) {
    return `${workerBase}/${mode}/${encodeURIComponent(channel)}/${postId}`;
  }
  return `/api/tg-media?mode=${mode}&channel=${encodeURIComponent(channel)}&id=${postId}`;
}
