"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Badge,
  Button,
  Card,
  Carousel,
  Column,
  Heading,
  Icon,
  IconButton,
  Line,
  Row,
  SegmentedControl,
  Tag,
  Text,
} from "@once-ui-system/core";
import type {
  AppItem,
  BrandingItem,
  LogoItem,
  SocialItem,
  WebsiteItem,
} from "@/types";
import brandingData from "@/content/branding.json";
import appsData from "@/content/apps.json";
import websitesData from "@/content/websites.json";
import logosData from "@/content/logos.json";
import socialData from "@/content/social.json";
import styles from "./WorkShowcase.module.scss";

type SecondaryCategory = "apps" | "websites" | "logos" | "social";

const brandingItems = brandingData as BrandingItem[];
const appItems = appsData as AppItem[];
const websiteItems = websitesData as WebsiteItem[];
const logoItems = logosData as LogoItem[];
const socialItems = socialData as SocialItem[];

const SECONDARY_TAB_OPTIONS: { value: SecondaryCategory; label: string }[] = [
  { value: "apps", label: "Apps" },
  { value: "websites", label: "Websites" },
  { value: "logos", label: "Logos" },
  { value: "social", label: "Social" },
];

function formatHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function AppFeatureCard({ item }: { item: AppItem }) {
  const hasVideo = Boolean(item.videoDemoUrl?.trim());
  const hasScreenshots = item.screenshots.length > 0;
  const [mediaMode, setMediaMode] = useState<"video" | "screenshots">(
    hasVideo ? "video" : "screenshots",
  );

  return (
    <Card
      fillWidth
      padding="l"
      radius="l"
      border="neutral-alpha-weak"
      background="surface"
      direction="column"
    >
      <div className={styles.appCardGrid}>
        <Column gap="20" fillWidth>
          <Column gap="8">
            <Heading as="h3" variant="heading-strong-xl" wrap="balance">
              {item.title}
            </Heading>
            <Text variant="body-default-m" onBackground="brand-weak">
              {item.tagline}
            </Text>
          </Column>

          <Column gap="16">
            <Column gap="4">
              <Text variant="label-strong-xs" onBackground="neutral-weak">
                WHAT IT DOES
              </Text>
              <Text variant="body-default-s" onBackground="neutral-strong">
                {item.whatItDoes}
              </Text>
            </Column>

            <Column gap="4">
              <Text variant="label-strong-xs" onBackground="neutral-weak">
                WHY I CODED IT
              </Text>
              <Text variant="body-default-s" onBackground="neutral-weak">
                {item.whyIBuiltIt}
              </Text>
            </Column>
          </Column>

          <Row gap="12" wrap vertical="center" paddingTop="4">
            {item.liveUrl && (
              <Button
                href={item.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="s"
                suffixIcon="arrowUpRight"
              >
                Open App
              </Button>
            )}
            {hasVideo && hasScreenshots && (
              <SegmentedControl
                compact
                value={mediaMode}
                onChange={(val) => setMediaMode(val as "video" | "screenshots")}
                buttons={[
                  { value: "video", label: "Video" },
                  { value: "screenshots", label: "Screenshots" },
                ]}
              />
            )}
          </Row>
        </Column>

        <Column fillWidth>
          {mediaMode === "video" && hasVideo ? (
            <div className={styles.appVideoWrap}>
              <video
                className={styles.appVideo}
                src={item.videoDemoUrl}
                autoPlay
                muted
                loop
                playsInline
                controls
              />
            </div>
          ) : hasScreenshots ? (
            <Carousel
              aspectRatio="16 / 10"
              sizes="(max-width: 900px) 100vw, 560px"
              items={item.screenshots.map((src, idx) => ({
                slide: src,
                alt: `${item.title} screenshot ${idx + 1}`,
              }))}
            />
          ) : null}
        </Column>
      </div>
    </Card>
  );
}

export function WorkShowcase() {
  const [activeSecondaryTab, setActiveSecondaryTab] = useState<SecondaryCategory>("apps");
  const [selectedBranding, setSelectedBranding] = useState<BrandingItem | null>(null);
  const [selectedSocial, setSelectedSocial] = useState<SocialItem | null>(null);

  const isOverlayOpen = Boolean(selectedBranding || selectedSocial);

  useEffect(() => {
    if (!isOverlayOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedBranding(null);
        setSelectedSocial(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOverlayOpen]);

  return (
    <Column id="work" fillWidth gap="xl" horizontal="center">
      {/* 1. PRINCIPAL SECTION: FEATURED BRANDING */}
      <div className={styles.brandingFeaturedWrap}>
        <Column fillWidth gap="24">
          <Column gap="8">
            <Row vertical="center" gap="12">
              <Badge
                arrow={false}
                background="brand-alpha-medium"
                onBackground="brand-strong"
                paddingX="12"
                paddingY="4"
                textVariant="label-strong-xs"
              >
                Principal Focus
              </Badge>
            </Row>
            <Row
              fillWidth
              horizontal="between"
              vertical="end"
              gap="16"
              wrap
              paddingTop="4"
            >
              <Heading as="h2" variant="display-strong-s" wrap="balance">
                Featured Branding
              </Heading>
              <Text
                variant="body-default-m"
                onBackground="neutral-weak"
                style={{ maxWidth: "30rem" }}
              >
                Full visual identities, packaging systems, and brand worlds built from the ground
                up.
              </Text>
            </Row>
          </Column>

          <div className={styles.brandingGrid}>
            {brandingItems.map((item) => (
              <button
                key={item.title}
                type="button"
                className={styles.brandingCard}
                onClick={() => setSelectedBranding(item)}
              >
                <div className={styles.brandingCoverWrap}>
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className={styles.brandingCover}
                  />
                  <span className={styles.brandingPill}>Featured Case Study</span>
                </div>
                <Column padding="24" gap="12" fillWidth flex={1} vertical="between">
                  <Column gap="12" fillWidth>
                    <Row horizontal="between" vertical="center" gap="8" fillWidth>
                      <Tag size="s" label={item.client} />
                      <Text variant="label-default-xs" onBackground="neutral-weak">
                        {item.media.length} slides
                      </Text>
                    </Row>
                    <Heading as="h3" variant="heading-strong-xl" wrap="balance">
                      {item.title}
                    </Heading>
                    <Text variant="body-default-s" onBackground="neutral-weak">
                      {item.summary}
                    </Text>
                  </Column>

                  <Row paddingTop="8" vertical="center">
                    <span className={styles.brandingCtaText}>
                      Explore Case Study
                      <Icon name="arrowRight" size="xs" />
                    </span>
                  </Row>
                </Column>
              </button>
            ))}
          </div>
        </Column>
      </div>

      {/* 2. SECONDARY SECTION: APPS, WEBSITES, LOGOS & SOCIAL */}
      <div className={styles.secondarySection}>
        <Column fillWidth gap="l" horizontal="center">
          <Line fillWidth background="neutral-alpha-weak" />

          <Row
            fillWidth
            horizontal="between"
            vertical="center"
            gap="16"
            wrap
            paddingTop="8"
          >
            <Column gap="4">
              <Heading as="h3" variant="heading-strong-xl">
                More Work
              </Heading>
              <Text variant="body-default-s" onBackground="neutral-weak">
                Supporting projects across apps, websites, logo marks, and social media.
              </Text>
            </Column>

            <SegmentedControl
              value={activeSecondaryTab}
              onChange={(value) => setActiveSecondaryTab(value as SecondaryCategory)}
              buttons={SECONDARY_TAB_OPTIONS.map((tab) => ({
                value: tab.value,
                label: tab.label,
              }))}
            />
          </Row>

          <div key={activeSecondaryTab} className={styles.tabPanel}>
            {activeSecondaryTab === "apps" && (
              <div className={styles.appsList}>
                {appItems.map((item) => (
                  <AppFeatureCard key={item.title} item={item} />
                ))}
              </div>
            )}

            {activeSecondaryTab === "websites" && (
              <div className={styles.websitesGrid}>
                {websiteItems.map((item) => (
                  <div key={item.title} className={styles.websiteCard}>
                    <div className={styles.browserChrome}>
                      <div className={styles.browserDots} aria-hidden>
                        <span />
                        <span />
                        <span />
                      </div>
                      <div className={styles.browserUrl}>{formatHost(item.liveDemoUrl)}</div>
                    </div>
                    <div className={styles.websiteViewport}>
                      <img
                        src={item.screenshot}
                        alt={item.title}
                        className={styles.websiteImage}
                      />
                    </div>
                    <Column padding="20" gap="12" fillWidth flex={1} vertical="between">
                      <Column gap="8">
                        <Heading as="h4" variant="heading-strong-l" wrap="balance">
                          {item.title}
                        </Heading>
                        <Text variant="body-default-s" onBackground="neutral-weak">
                          {item.description}
                        </Text>
                      </Column>
                      <Row paddingTop="8">
                        <Button
                          href={item.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="primary"
                          size="s"
                        >
                          Live Demo ↗
                        </Button>
                      </Row>
                    </Column>
                  </div>
                ))}
              </div>
            )}

            {activeSecondaryTab === "logos" && (
              <div className={styles.logosGrid}>
                {logoItems.map((item) => (
                  <div key={item.clientName} className={styles.logoTile}>
                    <img
                      src={item.image}
                      alt={item.clientName}
                      className={styles.logoImage}
                    />
                    <span className={styles.logoLabel}>{item.clientName}</span>
                  </div>
                ))}
              </div>
            )}

            {activeSecondaryTab === "social" && (
              <div className={styles.socialGrid}>
                {socialItems.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    className={styles.socialCard}
                    onClick={() => setSelectedSocial(item)}
                    aria-label={`Preview ${item.title}`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className={styles.socialImage}
                    />
                    <div className={styles.socialOverlay}>
                      <Text variant="label-strong-s">{item.title}</Text>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </Column>
      </div>

      {/* Behance-style Branding Case Study Modal (portaled to body to escape RevealFx transform) */}
      {selectedBranding &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.modalBackdrop}
            role="dialog"
            aria-modal="true"
            aria-label={selectedBranding.title}
            onClick={() => setSelectedBranding(null)}
          >
            <div className={styles.modalSheet} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalTopBar}>
                <Row gap="12" vertical="center" wrap>
                  <Badge arrow={false} background="brand-alpha-weak" onBackground="brand-strong">
                    {selectedBranding.client}
                  </Badge>
                  <Heading as="h3" variant="heading-strong-m">
                    {selectedBranding.title}
                  </Heading>
                </Row>
                <IconButton
                  icon="close"
                  variant="secondary"
                  size="m"
                  aria-label="Close case study"
                  onClick={() => setSelectedBranding(null)}
                />
              </div>

              <Column padding="24" gap="8">
                <Text variant="body-default-m" onBackground="neutral-weak">
                  {selectedBranding.summary}
                </Text>
              </Column>

              <div className={styles.behanceStack}>
                {selectedBranding.media.map((media, idx) =>
                  media.type === "video" ? (
                    <video
                      key={`${media.url}-${idx}`}
                      className={styles.behanceMedia}
                      src={media.url}
                      autoPlay
                      muted
                      loop
                      playsInline
                    />
                  ) : (
                    <img
                      key={`${media.url}-${idx}`}
                      className={styles.behanceMedia}
                      src={media.url}
                      alt={`${selectedBranding.title} visual ${idx + 1}`}
                    />
                  ),
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Social 4:5 Lightbox Modal (portaled to body to escape RevealFx transform) */}
      {selectedSocial &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.lightboxBackdrop}
            role="dialog"
            aria-modal="true"
            aria-label={selectedSocial.title}
            onClick={() => setSelectedSocial(null)}
          >
            <div className={styles.lightboxClose}>
              <IconButton
                icon="close"
                variant="secondary"
                size="m"
                aria-label="Close preview"
                onClick={() => setSelectedSocial(null)}
              />
            </div>
            <img
              src={selectedSocial.image}
              alt={selectedSocial.title}
              className={styles.lightboxImage}
              onClick={(e) => e.stopPropagation()}
            />
            <Text variant="label-strong-m" onBackground="neutral-strong">
              {selectedSocial.title}
            </Text>
          </div>,
          document.body,
        )}
    </Column>
  );
}
