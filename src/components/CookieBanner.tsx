"use client";

import { Button, Column, Row, SmartLink, Text } from "@once-ui-system/core";
import { useEffect, useState } from "react";
import styles from "./CookieBanner.module.scss";

export const COOKIE_CONSENT_KEY = "abstrogfx-cookie-consent";
export const OPEN_COOKIE_NOTICE_EVENT = "abstrogfx:open-cookies";

export function openCookieNotice() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(OPEN_COOKIE_NOTICE_EVENT));
  }
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }

    const handleOpen = () => setVisible(true);
    window.addEventListener(OPEN_COOKIE_NOTICE_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_COOKIE_NOTICE_EVENT, handleOpen);
  }, []);

  const saveChoice = (choice: "accepted" | "essential") => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <section className={styles.bannerWrap} aria-label="Cookie notice">
      <Column gap="12">
        <Column gap="4">
          <Text variant="label-strong-s" onBackground="neutral-strong">
            Cookie &amp; Storage Notice
          </Text>
          <Text variant="body-default-xs" onBackground="neutral-weak">
            This site uses lightweight local storage for theme and consent preferences alongside
            Cloudflare edge caching. Read our <SmartLink href="/privacy">Privacy Policy</SmartLink>{" "}
            for details.
          </Text>
        </Column>

        <Row gap="8" horizontal="end" wrap>
          <Button variant="secondary" size="s" onClick={() => saveChoice("essential")}>
            Essential Only
          </Button>
          <Button variant="primary" size="s" onClick={() => saveChoice("accepted")}>
            Accept
          </Button>
        </Row>
      </Column>
    </section>
  );
}
