// Cloudflare Pages Function: /api/tg-media?mode=thumb|full&channel=<handle>&id=<postId>
// Zero-storage Telegram public channel media proxy with 30-day Cloudflare Edge Cache
// and Range header pass-through for smooth MP4 streaming on desktop and iOS Safari.

const ALLOWED_CHANNELS = new Map([
  ["brutalistarchitecture", "BrutalistArchitecture"],
  ["surrealcubes", "SurrealCubes"],
  ["minimamaxima", "MinimaMaxima"],
]);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Range",
};

function extractMediaUrl(html, canonicalChannel, postId, mode) {
  // 1. Narrow down to the specific anchor for this postId first so multi-photo
  //    Telegram albums resolve the exact item rather than the first/last slide.
  const anchorRe = new RegExp(
    `<a[^>]+href="https://t\\.me/${canonicalChannel}/${postId}(?:\\?[^"]*)?"[^>]*>[\\s\\S]*?</a>`,
    "gi",
  );
  const anchorMatches = [...html.matchAll(anchorRe)].map((m) => m[0]);
  const scopedHtml =
    anchorMatches.find(
      (a) => a.includes("background-image:url") || a.includes("<video"),
    ) || html;

  if (mode === "full") {
    const videoMatch = scopedHtml.match(/<video[^>]+src="([^"]+)"/i);
    if (videoMatch) return videoMatch[1];
  }

  const bgMatches = [...scopedHtml.matchAll(/background-image:url\('([^']+)'\)/gi)];
  if (bgMatches.length > 0) {
    return mode === "thumb"
      ? bgMatches[0][1]
      : bgMatches[bgMatches.length - 1][1];
  }

  return null;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request } = context;
  const url = new URL(request.url);

  const mode = url.searchParams.get("mode") === "full" ? "full" : "thumb";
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
  const cacheKeyUrl = new URL(request.url);
  if (rangeHeader) {
    cacheKeyUrl.searchParams.set("_range", rangeHeader);
  }
  const cacheKey = new Request(cacheKeyUrl.toString(), { method: "GET" });

  const cachedResponse = await cache.match(cacheKey);
  if (cachedResponse) {
    return cachedResponse;
  }

  const embedUrl = `https://t.me/${canonicalChannel}/${postId}?embed=1&mode=tme&single=1`;
  const embedRes = await fetch(embedUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; AbstrogfxGalleryProxy/1.0)",
    },
  });

  if (!embedRes.ok) {
    return new Response("Failed to fetch Telegram embed", {
      status: 502,
      headers: CORS_HEADERS,
    });
  }

  const html = await embedRes.text();
  const mediaUrl = extractMediaUrl(html, canonicalChannel, postId, mode);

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
  responseHeaders.set(
    "Cache-Control",
    "public, max-age=2592000, s-maxage=2592000, immutable",
  );
  responseHeaders.set("Accept-Ranges", "bytes");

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
