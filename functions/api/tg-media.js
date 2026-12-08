// Cloudflare Pages Function: /api/tg-media?mode=thumb|full|media&channel=<handle>&id=<postId>
// Zero-storage Telegram public channel media proxy with isolated v2 per-post Edge Cache
// and Range header pass-through for smooth MP4 streaming on desktop and iOS Safari.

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

function extractExactPostMedia(html, canonicalChannel, postId, isFullMode) {
  const mediaAnchorRe =
    /<a\b[^>]*class="[^"]*(?:tgme_widget_message_photo_wrap|tgme_widget_message_video_player)[^"]*"[^>]*>[\s\S]*?<\/a>/gi;
  const targetHrefRe = new RegExp(
    `href="https:\\/\\/t\\.me\\/${canonicalChannel}\\/${postId}(?:\\?[^"]*)?"`,
    "i",
  );

  const allMediaAnchors = [...html.matchAll(mediaAnchorRe)].map((m) => m[0]);
  const exactAnchor = allMediaAnchors.find((anchor) => targetHrefRe.test(anchor));

  if (!exactAnchor) {
    if (allMediaAnchors.length > 1) return null;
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
  const embedUrl = `https://t.me/${canonicalChannel}/${postId}?embed=1&mode=tme&single=1`;
  const embedRes = await fetch(embedUrl, { headers: { "User-Agent": USER_AGENT } });
  if (embedRes.ok) {
    const embedHtml = await embedRes.text();
    const urlFromEmbed = extractExactPostMedia(embedHtml, canonicalChannel, postId, isFullMode);
    if (urlFromEmbed) return urlFromEmbed;
  }

  const feedUrl = `https://t.me/s/${canonicalChannel}/${postId}`;
  const feedRes = await fetch(feedUrl, { headers: { "User-Agent": USER_AGENT } });
  if (feedRes.ok) {
    const feedHtml = await feedRes.text();
    const urlFromFeed = extractExactPostMedia(feedHtml, canonicalChannel, postId, isFullMode);
    if (urlFromFeed) return urlFromFeed;
  }

  return null;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request } = context;
  const url = new URL(request.url);

  const rawMode = url.searchParams.get("mode") || "thumb";
  const isFullMode = rawMode === "full" || rawMode === "media";
  const normalizedMode = isFullMode ? "full" : "thumb";
  const rawChannel = (url.searchParams.get("channel") || "").trim();
  const postId = (url.searchParams.get("id") || "").trim();

  const canonicalChannel = ALLOWED_CHANNELS.get(rawChannel.toLowerCase());
  if (!canonicalChannel || !/^\d+$/.test(postId)) {
    return new Response("Forbidden channel or invalid post ID", {
      status: 403,
      headers: CORS_HEADERS,
    });
  }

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

  for (const headerName of ["Content-Length", "Content-Range", "ETag"]) {
    const val = mediaRes.headers.get(headerName);
    if (val) responseHeaders.set(headerName, val);
  }

  const finalResponse = new Response(mediaRes.body, {
    status: mediaRes.status,
    headers: responseHeaders,
  });

  if (mediaRes.status === 200) {
    context.waitUntil(cache.put(cacheKey, finalResponse.clone()));
  }

  return finalResponse;
}
