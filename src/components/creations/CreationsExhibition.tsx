"use client";

import galleryData from "@/content/telegram-gallery.json";
import {
  type TelegramChannelData,
  type TelegramGalleryIndex,
  type TelegramGalleryItem,
  getTelegramMediaUrl,
  normalizeGalleryChannels,
} from "@/utils/telegramMedia";
import {
  Badge,
  Button,
  Column,
  Heading,
  Icon,
  IconButton,
  Row,
  SegmentedControl,
  Tag,
  Text,
} from "@once-ui-system/core";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./CreationsExhibition.module.scss";

type MediaFilter = "all" | "photo" | "video";

interface LightboxState {
  channel: TelegramChannelData;
  items: TelegramGalleryItem[];
  index: number;
}

const INITIAL_ITEMS_PER_CHANNEL = 12;
const LOAD_MORE_STEP = 16;
const HOVER_DEBOUNCE_MS = 180;

const SHORT_CHAPTER_LABELS: Record<string, string> = {
  MinimaMaxima: "Minima Maxima",
  BrutalistArchitecture: "Brutalist Architecture",
  SurrealCubes: "Surreal Cubes",
};

const typedGallery = galleryData as TelegramGalleryIndex;

function toCssAspectRatio(ratio: string): string {
  const parts = ratio.split("/");
  if (parts.length === 2 && Number(parts[0]) > 0 && Number(parts[1]) > 0) {
    return `${parts[0]} / ${parts[1]}`;
  }
  return "4 / 5";
}

function formatShortDate(iso: string | null): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

export function CreationsExhibition() {
  const channels = useMemo(() => normalizeGalleryChannels(typedGallery.channels), []);
  const [filter, setFilter] = useState<MediaFilter>("all");
  const [activeChapter, setActiveChapter] = useState<string>(channels[0]?.handle || "MinimaMaxima");
  const [visibleCounts, setVisibleCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(channels.map((c) => [c.handle, INITIAL_ITEMS_PER_CHANNEL])),
  );

  // Strict single-decoder guarantee: at most ONE hovered video key across the entire grid.
  const [hoveredVideoKey, setHoveredVideoKey] = useState<string | null>(null);
  const [hoverVideoPlaying, setHoverVideoPlaying] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const clearHoverVideo = useCallback(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHoveredVideoKey(null);
    setHoverVideoPlaying(false);
  }, []);

  const handleCardMouseEnter = useCallback(
    (cardKey: string, isVideo: boolean) => {
      if (!isVideo || lightbox) return;
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
      setHoverVideoPlaying(false);
      hoverTimerRef.current = setTimeout(() => {
        setHoveredVideoKey(cardKey);
      }, HOVER_DEBOUNCE_MS);
    },
    [lightbox],
  );

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  // Track which chapter is currently in view as the visitor scrolls.
  useEffect(() => {
    const elements = channels
      .map((c) => document.getElementById(`chapter-${c.handle}`))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const handle = visible[0].target.id.replace(/^chapter-/, "");
          setActiveChapter(handle);
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0.05 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [channels]);

  // Lightbox keyboard navigation (Esc, ArrowLeft, ArrowRight) + body scroll lock.
  useEffect(() => {
    if (!lightbox) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightbox(null);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null,
        );
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                index: (prev.index - 1 + prev.items.length) % prev.items.length,
              }
            : null,
        );
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightbox]);

  const totalIndexedWorks = useMemo(
    () => channels.reduce((acc, c) => acc + c.counts.total, 0),
    [channels],
  );

  const scrollToChapter = (handle: string) => {
    setActiveChapter(handle);
    const el = document.getElementById(`chapter-${handle}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleFilterChange = (nextFilter: MediaFilter) => {
    clearHoverVideo();
    setFilter(nextFilter);
  };

  const activeLightboxItem = lightbox ? lightbox.items[lightbox.index] : null;

  return (
    <div className={styles.exhibitionRoot}>
      {/* Exhibition Hero Header */}
      <Column fillWidth horizontal="center" align="center" gap="16" paddingTop="16">
        <Row gap="8" horizontal="center" vertical="center" wrap>
          <Badge
            arrow={false}
            background="brand-alpha-weak"
            onBackground="brand-strong"
            paddingX="12"
            paddingY="4"
            textVariant="label-strong-xs"
          >
            <Row gap="8" vertical="center">
              <Icon name="sparkles" size="xs" />
              <span>Created with Generative AI</span>
            </Row>
          </Badge>
          <Badge
            arrow={false}
            background="neutral-alpha-weak"
            onBackground="neutral-strong"
            paddingX="12"
            paddingY="4"
            textVariant="label-default-xs"
          >
            {totalIndexedWorks} Works · 3 Curated Channels
          </Badge>
        </Row>
        <Heading as="h1" variant="display-strong-l" wrap="balance" align="center">
          Visual Creations &amp; Channels
        </Heading>
        <Text
          variant="body-default-l"
          onBackground="neutral-weak"
          align="center"
          wrap="balance"
          style={{ maxWidth: "42rem" }}
        >
          Every artwork, architectural study, and 3D motion piece in this gallery is imagined,
          directed, and created using Generative AI tools across three ongoing collections.
        </Text>
      </Column>

      {/* Sticky Glassmorphic Chapter Bar + Media Filter */}
      <nav className={styles.stickyBar} aria-label="Exhibition chapters">
        <div className={styles.chapterPills}>
          {channels.map((channel, idx) => {
            const chapterNum = String(idx + 1).padStart(2, "0");
            const isActive = activeChapter === channel.handle;
            const shortLabel = SHORT_CHAPTER_LABELS[channel.handle] || channel.title;
            return (
              <button
                key={channel.handle}
                type="button"
                onClick={() => scrollToChapter(channel.handle)}
                className={`${styles.chapterPill} ${isActive ? styles.chapterPillActive : ""}`}
              >
                <span className={styles.chapterNum}>{chapterNum}</span>
                <span>{shortLabel}</span>
              </button>
            );
          })}
        </div>

        <Row horizontal="end">
          <SegmentedControl
            compact
            value={filter}
            onChange={(val) => handleFilterChange(val as MediaFilter)}
            buttons={[
              { value: "all", label: "All" },
              { value: "photo", label: "Stills" },
              { value: "video", label: "Motion" },
            ]}
          />
        </Row>
      </nav>

      {/* Sequential 3-Chapter Exhibition */}
      {channels.map((channel, chapterIdx) => {
        const chapterNum = String(chapterIdx + 1).padStart(2, "0");
        const filteredItems =
          filter === "all" ? channel.items : channel.items.filter((item) => item.type === filter);

        const limit = visibleCounts[channel.handle] ?? INITIAL_ITEMS_PER_CHANNEL;
        const visibleItems = filteredItems.slice(0, limit);
        const remainingCount = Math.max(0, filteredItems.length - visibleItems.length);

        // Distribute visible items into 4 stable columns so "Load More" appends
        // smoothly at the bottom without reflowing previously rendered thumbnails.
        const columns: {
          id: string;
          entries: { item: TelegramGalleryItem; flatIndex: number }[];
        }[] = [
          { id: `${channel.handle}-col-0`, entries: [] },
          { id: `${channel.handle}-col-1`, entries: [] },
          { id: `${channel.handle}-col-2`, entries: [] },
          { id: `${channel.handle}-col-3`, entries: [] },
        ];
        visibleItems.forEach((item, idx) => {
          columns[idx % 4].entries.push({ item, flatIndex: idx });
        });

        return (
          <section
            key={channel.handle}
            id={`chapter-${channel.handle}`}
            className={`${styles.chapterSection} ${chapterIdx > 0 ? styles.chapterDeferred : ""}`}
          >
            {/* Chapter Header Card */}
            <div className={styles.chapterHeaderCard}>
              <Row fillWidth horizontal="between" vertical="start" gap="20" wrap>
                <Column gap="12" style={{ maxWidth: "42rem" }}>
                  <Row gap="8" vertical="center" wrap>
                    <span className={styles.chapterIndexBadge}>{chapterNum}</span>
                    <Tag size="s" label={channel.tag} />
                    <Tag
                      size="s"
                      label={
                        channel.counts.total > 0
                          ? `${channel.counts.photos} Stills · ${channel.counts.videos} Motion`
                          : `@${channel.handle}`
                      }
                    />
                  </Row>
                  <Heading as="h2" variant="display-strong-xs" wrap="balance">
                    {channel.title}
                  </Heading>
                  <Text variant="body-default-m" onBackground="neutral-weak">
                    {channel.subtitle}
                  </Text>
                </Column>

                <Row gap="12" vertical="center" paddingTop="4">
                  <Button
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    size="s"
                  >
                    View on Telegram ↗
                  </Button>
                </Row>
              </Row>
            </div>

            {/* Chapter Grid or Clean Curatorial Empty State */}
            {visibleItems.length > 0 ? (
              <>
                <div className={styles.masonryGrid}>
                  {columns.map((col) => (
                    <div key={col.id} className={styles.masonryColumn}>
                      {col.entries.map(({ item, flatIndex }) => {
                        const cardKey = `${channel.handle}/${item.postId}`;
                        const isVideo = item.type === "video";
                        const isHoveredVideo = isVideo && hoveredVideoKey === cardKey;
                        const thumbUrl = getTelegramMediaUrl("thumb", channel.handle, item.postId);

                        return (
                          <button
                            key={cardKey}
                            type="button"
                            className={styles.artCard}
                            draggable={false}
                            onContextMenu={(e) => e.preventDefault()}
                            onDragStart={(e) => e.preventDefault()}
                            onMouseEnter={() => handleCardMouseEnter(cardKey, isVideo)}
                            onMouseLeave={clearHoverVideo}
                            onClick={() => {
                              clearHoverVideo();
                              setLightbox({
                                channel,
                                items: filteredItems,
                                index: flatIndex,
                              });
                            }}
                            aria-label={`Open ${channel.title} post ${item.postId}`}
                          >
                            <div
                              className={styles.artMediaBox}
                              style={{ aspectRatio: toCssAspectRatio(item.aspectRatio) }}
                              onContextMenu={(e) => e.preventDefault()}
                            >
                              <img
                                src={thumbUrl}
                                alt={
                                  item.caption || `${channel.title} visual study #${item.postId}`
                                }
                                loading="lazy"
                                decoding="async"
                                draggable={false}
                                onContextMenu={(e) => e.preventDefault()}
                                className={styles.artThumb}
                              />

                              {isHoveredVideo && (
                                <video
                                  className={`${styles.hoverVideoOverlay} ${hoverVideoPlaying ? styles.hoverVideoReady : ""}`}
                                  src={getTelegramMediaUrl("full", channel.handle, item.postId)}
                                  onPlaying={() => setHoverVideoPlaying(true)}
                                  onContextMenu={(e) => e.preventDefault()}
                                  controlsList="nodownload noplaybackrate noremoteplayback"
                                  disablePictureInPicture
                                  disableRemotePlayback
                                  draggable={false}
                                  autoPlay
                                  muted
                                  loop
                                  playsInline
                                  preload="metadata"
                                />
                              )}

                              <span
                                className={styles.mediaShield}
                                aria-hidden="true"
                                onContextMenu={(e) => e.preventDefault()}
                                onDragStart={(e) => e.preventDefault()}
                              />

                              {isVideo && (
                                <span className={styles.videoPill}>
                                  ▶ {item.duration || "Loop"}
                                </span>
                              )}

                              {item.caption && (
                                <div className={styles.cardHoverCaption}>{item.caption}</div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>

                {remainingCount > 0 && (
                  <Row fillWidth horizontal="center" paddingTop="12">
                    <Button
                      variant="secondary"
                      size="m"
                      onClick={() =>
                        setVisibleCounts((prev) => ({
                          ...prev,
                          [channel.handle]:
                            (prev[channel.handle] ?? INITIAL_ITEMS_PER_CHANNEL) + LOAD_MORE_STEP,
                        }))
                      }
                    >
                      Load More Creations (+{remainingCount})
                    </Button>
                  </Row>
                )}
              </>
            ) : (
              <div className={styles.emptyChannelBox}>
                <Text variant="heading-strong-m" onBackground="neutral-strong">
                  {channel.counts.total === 0
                    ? `@${channel.handle} archive syncs once public web preview is enabled`
                    : `No ${filter === "photo" ? "stills" : "motion works"} in ${channel.title}`}
                </Text>
                <Text
                  variant="body-default-s"
                  onBackground="neutral-weak"
                  style={{ maxWidth: "30rem" }}
                >
                  {channel.counts.total === 0
                    ? "Follow or view the live channel feed directly on Telegram."
                    : "Switch the filter bar above to All to view the full collection."}
                </Text>
                <Row paddingTop="4">
                  <Button
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    size="s"
                  >
                    Open @{channel.handle} on Telegram ↗
                  </Button>
                </Row>
              </div>
            )}
          </section>
        );
      })}

      {/* High-End Dark Artistic Lightbox Modal (portaled to body) */}
      {lightbox &&
        activeLightboxItem &&
        typeof document !== "undefined" &&
        createPortal(
          <dialog
            open
            className={styles.lightboxBackdrop}
            aria-modal="true"
            aria-label={`${lightbox.channel.title} artwork #${activeLightboxItem.postId}`}
            onContextMenu={(e) => e.preventDefault()}
          >
            <button
              type="button"
              className={styles.lightboxDismissLayer}
              aria-label="Close lightbox"
              onClick={() => setLightbox(null)}
            />

            <div className={styles.lightboxTopBar}>
              <Row gap="12" vertical="center" wrap>
                <Badge arrow={false} background="brand-alpha-weak" onBackground="brand-strong">
                  @{lightbox.channel.handle}
                </Badge>
                <Text variant="label-default-s" onBackground="neutral-weak">
                  {lightbox.index + 1} / {lightbox.items.length}
                </Text>
              </Row>

              <IconButton
                icon="close"
                variant="secondary"
                size="m"
                aria-label="Close lightbox"
                onClick={() => setLightbox(null)}
              />
            </div>

            <div className={styles.lightboxStage}>
              {lightbox.items.length > 1 && (
                <div className={styles.lightboxNavPrev}>
                  <IconButton
                    icon="chevronLeft"
                    variant="secondary"
                    size="l"
                    aria-label="Previous creation"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                              ...prev,
                              index: (prev.index - 1 + prev.items.length) % prev.items.length,
                            }
                          : null,
                      )
                    }
                  />
                </div>
              )}

              {activeLightboxItem.type === "video" ? (
                <video
                  key={`${lightbox.channel.handle}-${activeLightboxItem.postId}`}
                  className={styles.lightboxMedia}
                  src={getTelegramMediaUrl(
                    "full",
                    lightbox.channel.handle,
                    activeLightboxItem.postId,
                  )}
                  poster={getTelegramMediaUrl(
                    "thumb",
                    lightbox.channel.handle,
                    activeLightboxItem.postId,
                  )}
                  controlsList="nodownload noplaybackrate noremoteplayback"
                  disablePictureInPicture
                  disableRemotePlayback
                  draggable={false}
                  autoPlay
                  loop
                  muted
                  controls
                  playsInline
                  onContextMenu={(e) => e.preventDefault()}
                />
              ) : (
                <div className={styles.lightboxImageWrap} onContextMenu={(e) => e.preventDefault()}>
                  <img
                    key={`${lightbox.channel.handle}-${activeLightboxItem.postId}`}
                    className={`${styles.lightboxMedia} ${styles.lightboxImageProtected}`}
                    src={getTelegramMediaUrl(
                      "full",
                      lightbox.channel.handle,
                      activeLightboxItem.postId,
                    )}
                    alt={
                      activeLightboxItem.caption ||
                      `${lightbox.channel.title} post #${activeLightboxItem.postId}`
                    }
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                  />
                  <span
                    className={styles.mediaShield}
                    aria-hidden="true"
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                  />
                </div>
              )}

              {lightbox.items.length > 1 && (
                <div className={styles.lightboxNavNext}>
                  <IconButton
                    icon="chevronRight"
                    variant="secondary"
                    size="l"
                    aria-label="Next creation"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                              ...prev,
                              index: (prev.index + 1) % prev.items.length,
                            }
                          : null,
                      )
                    }
                  />
                </div>
              )}
            </div>

            <div className={styles.lightboxBottomBar}>
              <Column gap="4" style={{ maxWidth: "42rem" }}>
                {activeLightboxItem.caption ? (
                  <Text variant="body-default-m" onBackground="neutral-strong">
                    {activeLightboxItem.caption}
                  </Text>
                ) : (
                  <Text variant="body-default-s" onBackground="neutral-weak">
                    {lightbox.channel.title} · Generative AI · #{activeLightboxItem.postId}
                  </Text>
                )}
                {activeLightboxItem.date && (
                  <Text variant="label-default-xs" onBackground="neutral-weak">
                    {formatShortDate(activeLightboxItem.date)}
                  </Text>
                )}
              </Column>

              <Button
                href={`https://t.me/${lightbox.channel.handle}/${activeLightboxItem.postId}`}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="s"
              >
                Open Post on Telegram ↗
              </Button>
            </div>
          </dialog>,
          document.body,
        )}
    </div>
  );
}
