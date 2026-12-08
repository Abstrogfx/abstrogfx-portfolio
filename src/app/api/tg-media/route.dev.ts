import { type NextRequest } from "next/server";

const ALLOWED_CHANNELS = new Map<string, string>([
  ["brutalistarchitecture", "BrutalistArchitecture"],
  ["surrealcubes", "SurrealCubes"],
  ["minimamaxima", "MinimaMaxima"],
]);

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Range",
};

function extractMediaUrl(
  html: string,
  canonicalChannel: string,
  postId: string,
  mode: "thumb" | "full",
): string | null {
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

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const mode = searchParams.get("mode") === "full" ? "full" : "thumb";
  const rawChannel = (searchParams.get("channel") || "").trim();
  const postId = (searchParams.get("id") || "").trim();

  const canonicalChannel = ALLOWED_CHANNELS.get(rawChannel.toLowerCase());
  if (!canonicalChannel || !/^\d+$/.test(postId)) {
    return new Response("Forbidden channel or invalid post ID", {
      status: 403,
      headers: CORS_HEADERS,
    });
  }

  const embedUrl = `https://t.me/${canonicalChannel}/${postId}?embed=1&mode=tme&single=1`;
  const embedRes = await fetch(embedUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; AbstrogfxGalleryProxy/1.0)",
    },
    next: { revalidate: 3600 },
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

  const rangeHeader = request.headers.get("Range") || "";
  const upstreamHeaders = new Headers();
  if (rangeHeader) {
    upstreamHeaders.set("Range", rangeHeader);
  }

  const mediaRes = await fetch(mediaUrl, {
    headers: upstreamHeaders,
    cache: "no-store",
  });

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

  return new Response(mediaRes.body, {
    status: mediaRes.status,
    headers: responseHeaders,
  });
}
