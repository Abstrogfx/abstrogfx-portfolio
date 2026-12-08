"use client";

import Link from "next/link";
import { Badge, Button, Column, Heading, Row, Tag, Text } from "@once-ui-system/core";
import galleryData from "@/content/telegram-gallery.json";
import { type TelegramGalleryIndex, getTelegramMediaUrl } from "@/utils/telegramMedia";
import styles from "./CreationsTeaser.module.scss";

const typedGallery = galleryData as TelegramGalleryIndex;

export function CreationsTeaser() {
  const channels = typedGallery.channels;
  const totalWorks = channels.reduce((sum, c) => sum + c.counts.total, 0);

  // Pick 1 preview thumbnail from each of the 3 channels (falling back if empty).
  const previewSamples: { channel: string; postId: number; label: string }[] = [];
  const brutalist = channels.find((c) => c.handle === "BrutalistArchitecture");
  const cubes = channels.find((c) => c.handle === "SurrealCubes");
  const minima = channels.find((c) => c.handle === "MinimaMaxima");

  if (brutalist?.items[0]) {
    previewSamples.push({
      channel: brutalist.handle,
      postId: brutalist.items[0].postId,
      label: "01 Brutalist",
    });
  }
  if (cubes?.items[0]) {
    previewSamples.push({
      channel: cubes.handle,
      postId: cubes.items[0].postId,
      label: "02 Surreal Cubes",
    });
  }
  if (minima?.items[0]) {
    previewSamples.push({
      channel: minima.handle,
      postId: minima.items[0].postId,
      label: "03 Minima Maxima",
    });
  } else if (brutalist?.items[2]) {
    previewSamples.push({
      channel: brutalist.handle,
      postId: brutalist.items[2].postId,
      label: "03 Study",
    });
  }

  return (
    <div className={styles.teaserCard}>
      <div className={styles.teaserGrid}>
        <Column gap="16">
          <Row gap="8" vertical="center" wrap>
            <Badge
              arrow={false}
              background="brand-alpha-weak"
              onBackground="brand-strong"
              paddingX="12"
              paddingY="4"
              textVariant="label-strong-xs"
            >
              Artistic Channels · {totalWorks}+ Works
            </Badge>
          </Row>

          <Heading as="h2" variant="display-strong-xs" wrap="balance">
            Visual Creations &amp; Channels
          </Heading>

          <Text variant="body-default-m" onBackground="neutral-weak" wrap="balance">
            Beyond client work, I curate and publish ongoing visual explorations across three
            Telegram channels: concrete brutalism, surreal 3D motion loops, and minimalist art.
          </Text>

          <Row gap="8" wrap>
            <Tag size="s" label="01 Brutalist Architecture" />
            <Tag size="s" label="02 Surreal Cubes" />
            <Tag size="s" label="03 Minima Maxima" />
          </Row>

          <Row paddingTop="4">
            <Button href="/creations" variant="secondary" size="m" prefixIcon="sparkles" arrowIcon>
              Enter Creations Gallery
            </Button>
          </Row>
        </Column>

        {previewSamples.length > 0 && (
          <div className={styles.previewStrip}>
            {previewSamples.map((sample) => (
              <Link
                key={`${sample.channel}-${sample.postId}`}
                href="/creations"
                className={styles.previewTile}
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                aria-label={`View ${sample.label} in Creations Gallery`}
              >
                <img
                  src={getTelegramMediaUrl("thumb", sample.channel, sample.postId)}
                  alt={sample.label}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                />
                <span
                  className={styles.previewShield}
                  aria-hidden="true"
                  onContextMenu={(e) => e.preventDefault()}
                />
                <span className={styles.previewBadge}>{sample.label}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
