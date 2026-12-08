#!/usr/bin/env node
/**
 * Zero-dependency Telegram public channel indexer.
 *
 * Crawls https://t.me/s/<handle> (public web preview, no bot token needed),
 * paginates backwards with ?before=<lowestPostId>, and writes a compact index
 * of permanent post IDs to src/content/telegram-gallery.json.
 *
 * Only permanent post IDs are stored. Telegram CDN URLs expire after a few
 * hours, so media is resolved at request time by the media proxy.
 *
 * Usage: npm run sync:telegram
 * Requires Node 18+ (global fetch).
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = resolve(__dirname, "../src/content/telegram-gallery.json");

const MAX_MEDIA_PER_CHANNEL = 300;
const MAX_PAGES_PER_CHANNEL = 60; // safety net against infinite loops
const REQUEST_DELAY_MS = 250;
const CAPTION_MAX_LENGTH = 140;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

// Display order matters: 01 Minima Maxima -> 02 Brutalist Architecture -> 03 Surreal Cubes.
const CHANNELS = [
  {
    handle: "MinimaMaxima",
    title: "Minima Maxima",
    subtitle:
      "Minimalist Generative AI creations, sculptural forms, and stripped-back visual composition.",
    tag: "Generative AI · Minimalist Art",
  },
  {
    handle: "BrutalistArchitecture",
    title: "Brutalist Architecture",
    subtitle:
      "Generative AI architectural studies exploring monolithic concrete through a lens that isn't just gray.",
    tag: "Generative AI · Architectural Study",
  },
  {
    handle: "SurrealCubes",
    title: "Surreal Cubes",
    subtitle:
      "Generative AI 3D motion loops, glass geometry, and surreal spatial studies.",
    tag: "Generative AI · 3D Motion & Surrealism",
  },
];

// Posts explicitly excluded per channel (e.g. non-brutalist posts in @BrutalistArchitecture).
const EXCLUDED_POST_IDS = {
  brutalistarchitecture: new Set([330, 331]),
};

// Common ratios to snap to, so the frontend gets clean "4/5" style values.
const COMMON_RATIOS = [
  [1, 1],
  [4, 5],
  [3, 4],
  [2, 3],
  [9, 16],
  [5, 4],
  [4, 3],
  [3, 2],
  [16, 9],
  [21, 9],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- HTML helpers ----------

function decodeEntities(str) {
  return str
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function htmlToText(html) {
  return decodeEntities(
    html
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 3);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}...`;
}

/** Converts a numeric width/height ratio into a clean "w/h" string. */
function ratioToAspectString(value) {
  if (!Number.isFinite(value) || value <= 0) return null;

  for (const [w, h] of COMMON_RATIOS) {
    if (Math.abs(value - w / h) / (w / h) < 0.025) return `${w}/${h}`;
  }

  const width = 1000;
  const height = Math.max(1, Math.round(1000 / value));
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(width, height);
  return `${width / d}/${height / d}`;
}

/** Converts a CSS padding-top percentage (height / width * 100) to a clean "w/h" ratio. */
function paddingToAspectRatio(paddingPercent) {
  if (!Number.isFinite(paddingPercent) || paddingPercent <= 0) return null;
  return ratioToAspectString(100 / paddingPercent);
}

/**
 * Splits a channel page into message chunks. Each chunk starts at a
 * .tgme_widget_message element and ends before the next one.
 */
function splitMessages(html) {
  const marker = 'class="tgme_widget_message_wrap';
  const parts = html.split(marker);
  parts.shift(); // header / channel info
  return parts;
}

/**
 * Parses one message chunk into zero or more media items. Albums (grouped
 * media) contain several photo/video anchors, each linking to its own post ID.
 */
function parseMessage(chunk, handle) {
  const dataPost = chunk.match(/data-post="([^"/]+)\/(\d+)"/);
  if (!dataPost) return { messageId: null, items: [] };

  const messageId = Number(dataPost[2]);

  // Skip service messages (channel created, pinned, photo changed, etc.)
  if (/class="[^"]*\bservice_message\b/.test(chunk)) {
    return { messageId, items: [] };
  }

  const dateMatch = chunk.match(/<time[^>]+datetime="([^"]+)"/);
  const date = dateMatch ? new Date(dateMatch[1]).toISOString() : null;

  const textMatch = chunk.match(
    /<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/
  );
  const captionText = textMatch ? htmlToText(textMatch[1]) : "";
  const caption = captionText ? truncate(captionText, CAPTION_MAX_LENGTH) : null;

  const items = [];
  const seenIds = new Set();

  const isGroupedAlbum = /tgme_widget_message_grouped/.test(chunk);

  // Every media element in Telegram's preview is an <a> with one of these classes.
  // In grouped albums (.tgme_widget_message_grouped), each child <a> carries its own
  // unique postId in href="https://t.me/<handle>/<postId>?single" plus its own
  // thumbnail background-image and/or <video> child.
  const anchorRe =
    /<a class="([^"]*(?:tgme_widget_message_photo_wrap|tgme_widget_message_video_player)[^"]*)"([^>]*)>([\s\S]*?)<\/a>/g;

  let match;
  while ((match = anchorRe.exec(chunk)) !== null) {
    const [, classAttr, attrs, inner] = match;

    const hrefMatch = attrs.match(
      new RegExp(`href="https:\\/\\/t\\.me\\/${handle}\\/(\\d+)(?:\\?[^"]*)?"`, "i"),
    ) || attrs.match(/href="https:\/\/t\.me\/[^/]+\/(\d+)(?:\?[^"]*)?"/i);

    // Never collapse multiple album children onto the parent messageId.
    if (!hrefMatch && isGroupedAlbum) continue;
    const postId = hrefMatch ? Number(hrefMatch[1]) : messageId;
    if (seenIds.has(postId)) continue;

    const isVideo =
      classAttr.includes("tgme_widget_message_video_player") ||
      /tgme_widget_message_video_wrap|<video\b|message_video_duration/.test(inner);

    const durationMatch = inner.match(
      /<time[^>]*class="[^"]*message_video_duration[^"]*"[^>]*>([^<]+)<\/time>/
    );
    const duration = isVideo && durationMatch ? durationMatch[1].trim() : null;

    // Ratio can come from data-ratio="w/h" (grouped albums), padding-top: X%
    // (single photos/videos), or explicit width/height px in inline styles.
    const dataRatioMatch = attrs.match(/data-ratio="([\d.]+)"/);
    const paddingMatch = (attrs + inner).match(/padding-top:\s*([\d.]+)%/);
    const sizeMatch = attrs.match(/width:\s*([\d.]+)px;[^"]*?height:\s*([\d.]+)px/);

    const aspectRatio =
      (dataRatioMatch && ratioToAspectString(Number(dataRatioMatch[1]))) ||
      (paddingMatch && paddingToAspectRatio(Number(paddingMatch[1]))) ||
      (sizeMatch &&
        Number(sizeMatch[2]) > 0 &&
        ratioToAspectString(Number(sizeMatch[1]) / Number(sizeMatch[2]))) ||
      (isVideo ? "1/1" : "4/5");

    seenIds.add(postId);
    items.push({
      postId,
      type: isVideo ? "video" : "photo",
      duration,
      aspectRatio,
      caption,
      date,
    });
  }

  // Fallback: an unsupported video (too large for the preview) may render
  // without a video_player anchor but still expose a duration.
  if (items.length === 0 && /message_media_not_supported/.test(chunk)) {
    const durationMatch = chunk.match(/message_video_duration[^>]*>([^<]+)</);
    if (durationMatch) {
      items.push({
        postId: messageId,
        type: "video",
        duration: durationMatch[1].trim(),
        aspectRatio: "1/1",
        caption,
        date,
      });
    }
  }

  return { messageId, items };
}

// ---------- Network ----------

async function fetchPage(handle, before) {
  const url = `https://t.me/s/${handle}${before ? `?before=${before}` : ""}`;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, "Accept-Language": "en" },
        redirect: "follow",
      });

      if (res.status === 429) {
        const wait = Number(res.headers.get("retry-after") || 5) * 1000;
        console.warn(`  429 rate limited, waiting ${wait}ms...`);
        await sleep(wait);
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      if (attempt === 3) throw err;
      console.warn(`  Retry ${attempt} for ${url}: ${err.message}`);
      await sleep(1000 * attempt);
    }
  }
  return "";
}

async function crawlChannel(channel) {
  const { handle } = channel;
  const itemsById = new Map();
  let before = null;
  let pages = 0;

  console.log(`\n> @${handle}`);

  while (itemsById.size < MAX_MEDIA_PER_CHANNEL && pages < MAX_PAGES_PER_CHANNEL) {
    const html = await fetchPage(handle, before);
    pages++;

    // A non-public or missing channel redirects to a landing page with no messages.
    const chunks = splitMessages(html);
    if (chunks.length === 0) {
      if (pages === 1) console.warn(`  No public messages found for @${handle}.`);
      break;
    }

    let lowestId = Infinity;
    const excludedSet = EXCLUDED_POST_IDS[handle.toLowerCase()] || new Set();
    for (const chunk of chunks) {
      const { messageId, items } = parseMessage(chunk, handle);
      if (messageId !== null && messageId < lowestId) lowestId = messageId;
      for (const item of items) {
        if (item.postId < lowestId) lowestId = item.postId;
        if (excludedSet.has(item.postId)) continue;
        if (!itemsById.has(item.postId)) itemsById.set(item.postId, item);
      }
    }

    console.log(`  page ${pages}: ${chunks.length} messages, ${itemsById.size} media so far`);

    // Stop when we reach the beginning of the channel or stop making progress.
    if (!Number.isFinite(lowestId) || lowestId <= 1 || lowestId === before) break;
    before = lowestId;

    await sleep(REQUEST_DELAY_MS);
  }

  const items = [...itemsById.values()]
    .sort((a, b) => b.postId - a.postId) // newest first
    .slice(0, MAX_MEDIA_PER_CHANNEL);

  const photos = items.filter((i) => i.type === "photo").length;
  const videos = items.length - photos;

  console.log(`  done: ${items.length} media (${photos} photos, ${videos} videos)`);

  return {
    handle,
    title: channel.title,
    subtitle: channel.subtitle,
    tag: channel.tag,
    url: `https://t.me/${handle}`,
    counts: { total: items.length, photos, videos },
    items,
  };
}

// ---------- Main ----------

async function main() {
  console.log("Syncing Telegram gallery...");
  const started = Date.now();

  const channels = [];
  for (const channel of CHANNELS) {
    try {
      channels.push(await crawlChannel(channel));
    } catch (err) {
      console.error(`  Failed to crawl @${channel.handle}: ${err.message}`);
      channels.push({
        handle: channel.handle,
        title: channel.title,
        subtitle: channel.subtitle,
        tag: channel.tag,
        url: `https://t.me/${channel.handle}`,
        counts: { total: 0, photos: 0, videos: 0 },
        items: [],
      });
    }
  }

  const totalItems = channels.reduce((sum, c) => sum + c.items.length, 0);
  if (totalItems === 0) {
    console.error("\nNo media found in any channel. Keeping existing gallery file untouched.");
    process.exit(1);
  }

  let generatedAt = new Date().toISOString();
  try {
    const existingRaw = await readFile(OUTPUT_PATH, "utf8");
    const existing = JSON.parse(existingRaw);
    if (JSON.stringify(existing.channels) === JSON.stringify(channels) && existing.generatedAt) {
      generatedAt = existing.generatedAt;
      console.log("\nNo channel changes detected since last sync.");
    }
  } catch {
    // First run or unreadable existing file; proceed with fresh timestamp.
  }

  const output = {
    generatedAt,
    channels,
  };

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(output)}\n`, "utf8");

  const sizeKb = (Buffer.byteLength(JSON.stringify(output)) / 1024).toFixed(1);
  console.log(
    `\nWrote ${totalItems} items to src/content/telegram-gallery.json (${sizeKb} KB) in ${(
      (Date.now() - started) /
      1000
    ).toFixed(1)}s`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
