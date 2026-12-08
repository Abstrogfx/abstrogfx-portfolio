/**
 * Cloudflare Worker: abstrogfx-tg-proxy (v2 - Album-Safe & Isolated Edge Cache)
 *
 * Deploy to your `abstrogfx-tg-proxy` Worker on Cloudflare (e.g. media.abstrogfx.com).
 *
 * Supported routes:
 *   - GET /thumb/:channel/:postId
 *   - GET /full/:channel/:postId
 *   - GET /media/:channel/:postId   (alias for /full/:channel/:postId)
 *   - GET /api/tg-media?mode=thumb|full|media&channel=<channel>&id=<postId>
 */

const ALLOWED_CHANNELS = new Map([
  ["minimamaxima", "MinimaMaxima"],
  ["brutalistarchitecture", "BrutalistArchitecture"],
  ["surrealcubes", "SurrealCubes"],
]);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Range",
};

const USER_AGENT = "Mozilla/5.0 (compatible; AbstrogfxGalleryProxy/2.0)";

/**
 * Extracts the exact image or video URL belonging strictly to `canonicalChannel/postId`.
 * Never falls back to selecting the first <video> or first photo_wrap of a multi-item album.
 */
function extractExactPostMedia(html, canonicalChannel, postId, isFullMode) {
  // Match every media anchor in the HTML and find the one whose href targets this exact postId.
  const mediaAnchorRe =
    /<a\b[^>]*class="[^"]*(?:tgme_widget_message_photo_wrap|tgme_widget_message_video_player)[^"]*"[^>]*>[\s\S]*?<\/a>/gi;
  const targetHrefRe = new RegExp(
    `href="https:\\/\\/t\\.me\\/${canonicalChannel}\\/${postId}(?:\\?[^"]*)?"`,
    "i",
  );

  const allMediaAnchors = [...html.matchAll(mediaAnchorRe)].map((m) => m[0]);
  const exactAnchor = allMediaAnchors.find((anchor) => targetHrefRe.test(anchor));

  // If the HTML contains multiple media anchors (an album) and none matched postId, abort
  // rather than returning item #1's media.
  if (!exactAnchor) {
    if (allMediaAnchors.length > 1) return null;
    // Single-item post fallback (verify the message block belongs to postId).
    const postMarkerRe = new RegExp(
      `data-post="${canonicalChannel}\\/${postId}"|href="https:\\/\\/t\\.me\\/${canonicalChannel}\\/${postId}(?:\\?[^"]*)?"`,
      "i",
    );
    if (!postMarkerRe.test(html)) return null;
  }

  const targetHtml = exactAnchor || html;

  if (isFullMode) {
    const videoMatch = targetHtml.match(/<video[^>]+src="([^"]+)"/i);
    if (videoMatch) return videoMatch[1];
  }

  const bgMatches = [...targetHtml.matchAll(/background-image:url\('([^']+)'\)/gi)];
  if (bgMatches.length > 0) {
    return isFullMode ? bgMatches[bgMatches.length - 1][1] : bgMatches[0][1];
  }

  return null;
}

async function resolveTelegramMediaUrl(canonicalChannel, postId, isFullMode) {
  // 1. Primary: single-post embed with &single=1 so Telegram isolates this postId.
  const embedUrl = `https://t.me/${canonicalChannel}/${postId}?embed=1&mode=tme&single=1`;
  const embedRes = await fetch(embedUrl, { headers: { "User-Agent": USER_AGENT } });
  if (embedRes.ok) {
    const embedHtml = await embedRes.text();
    const urlFromEmbed = extractExactPostMedia(embedHtml, canonicalChannel, postId, isFullMode);
    if (urlFromEmbed) return urlFromEmbed;
  }

  // 2. Fallback: public channel feed page around postId, strictly matching href$="/<channel>/<postId>".
  const feedUrl = `https://t.me/s/${canonicalChannel}/${postId}`;
  const feedRes = await fetch(feedUrl, { headers: { "User-Agent": USER_AGENT } });
  if (feedRes.ok) {
    const feedHtml = await feedRes.text();
    const urlFromFeed = extractExactPostMedia(feedHtml, canonicalChannel, postId, isFullMode);
    if (urlFromFeed) return urlFromFeed;
  }

  return null;
}

function parseRouteParams(url) {
  const parts = url.pathname.split("/").filter(Boolean);

  // Query-string route: /api/tg-media?mode=thumb|full|media&channel=...&id=...
  if (
    (parts.length === 2 && parts[0] === "api" && parts[1] === "tg-media") ||
    url.searchParams.has("channel")
  ) {
    return {
      rawMode: url.searchParams.get("mode") || "thumb",
      rawChannel: (url.searchParams.get("channel") || "").trim(),
      postId: (url.searchParams.get("id") || "").trim(),
    };
  }

  // Path route: /:mode/:channel/:postId (mode = thumb | full | media)
  if (parts.length === 3) {
    return {
      rawMode: parts[0],
      rawChannel: parts[1].trim(),
      postId: parts[2].trim(),
    };
  }

  return null;
}

export default {
  async fetch(request, _env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const parsed = parseRouteParams(url);
    if (!parsed) {
      return new Response("Usage: /thumb|full|media/<channel>/<postId>", {
        status: 400,
        headers: CORS_HEADERS,
      });
    }

    const isFullMode = parsed.rawMode === "full" || parsed.rawMode === "media";
    const normalizedMode = isFullMode ? "full" : "thumb";
    const canonicalChannel = ALLOWED_CHANNELS.get(parsed.rawChannel.toLowerCase());
    const { postId } = parsed;

    if (!canonicalChannel || !/^\d+$/.test(postId)) {
      return new Response("Forbidden channel or invalid post ID", {
        status: 403,
        headers: CORS_HEADERS,
      });
    }

    // Distinct v2 cache key per mode + canonicalChannel + postId (+ Range) so grouped
    // album siblings never share cached bytes and old v1 duplicates are bypassed.
    const cache = caches.default;
    const rangeHeader = request.headers.get("Range") || "";
    const cacheKeyUrl = new URL(
      `https://tg-cache.abstrogfx.internal/v2/${normalizedMode}/${canonicalChannel}/${postId}`,
    );
    if (rangeHeader) {
      cacheKeyUrl.searchParams.set("range", rangeHeader);
    }
    const cacheKey = new Request(cacheKeyUrl.toString(), { method: "GET" });

    const cachedResponse = await cache.match(cacheKey);
    if (cachedResponse) {
      return cachedResponse;
    }

    const mediaUrl = await resolveTelegramMediaUrl(canonicalChannel, postId, isFullMode);

    if (!mediaUrl) {
      return new Response("Media not found in post", {
        status: 404,
        headers: CORS_HEADERS,
      });
    }

    const upstreamHeaders = new Headers();
    if (rangeHeader) {
      upstreamHeaders.set("Range", rangeHeader);
    }

    const mediaRes = await fetch(mediaUrl, { headers: upstreamHeaders });
    if (!mediaRes.ok && mediaRes.status !== 206) {
      return new Response("Upstream media fetch failed", {
        status: 502,
        headers: CORS_HEADERS,
      });
    }

    const responseHeaders = new Headers(CORS_HEADERS);
    responseHeaders.set(
      "Content-Type",
      mediaRes.headers.get("Content-Type") || "application/octet-stream",
    );
    responseHeaders.set("Cache-Control", "public, max-age=2592000, s-maxage=2592000, immutable");
    responseHeaders.set("Accept-Ranges", "bytes");
    responseHeaders.set("X-Abstrogfx-Post", `${canonicalChannel}/${postId}`);

    for (const h of ["Content-Length", "Content-Range", "ETag"]) {
      const val = mediaRes.headers.get(h);
      if (val) responseHeaders.set(h, val);
    }

    const finalResponse = new Response(mediaRes.body, {
      status: mediaRes.status,
      headers: responseHeaders,
    });

    if (mediaRes.status === 200) {
      ctx.waitUntil(cache.put(cacheKey, finalResponse.clone()));
    }

    return finalResponse;
  },
};
