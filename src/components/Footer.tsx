"use client";

import { person, social } from "@/resources";
import { IconButton, Row, SmartLink, Text } from "@once-ui-system/core";
import Link from "next/link";
import { openCookieNotice } from "./CookieBanner";
import styles from "./Footer.module.scss";

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <Row
      as="footer"
      fillWidth
      paddingY="16"
      paddingX="16"
      horizontal="center"
      className={styles.footerOuter}
      s={{ direction: "column" }}
    >
      <Row maxWidth="l" fillWidth paddingX="8">
        <div className={styles.footerInner}>
          <div className={styles.topRow}>
            <Text variant="body-default-s" onBackground="neutral-strong">
              <Text onBackground="neutral-weak">© {currentYear} /</Text>
              <Text paddingX="4">{person.name}</Text>
              <Text onBackground="neutral-weak">
                / Portfolio built using <SmartLink href="https://once-ui.com">Once UI</SmartLink> +
                Manual adjustments
              </Text>
            </Text>

            <Row gap="8" vertical="center">
              {social.map(
                (item) =>
                  item.link && (
                    <IconButton
                      key={item.name}
                      href={item.link}
                      icon={item.icon}
                      tooltip={item.name}
                      aria-label={item.name}
                      size="s"
                      variant="ghost"
                    />
                  ),
              )}
            </Row>
          </div>

          <nav className={styles.navLinks} aria-label="Footer navigation">
            <Link href="/#work" className={styles.footerLink}>
              Work
            </Link>
            <Link href="/creations" className={styles.footerLink}>
              Creations
            </Link>
            <Link href="/#contact" className={styles.footerLink}>
              Contact
            </Link>
            <span className={styles.linkDivider} aria-hidden="true">
              /
            </span>
            <Link href="/privacy" className={styles.footerLink}>
              Privacy Policy
            </Link>
            <Link href="/terms" className={styles.footerLink}>
              Terms of Service
            </Link>
            <button type="button" onClick={openCookieNotice} className={styles.footerLink}>
              Cookie Notice
            </button>
          </nav>
        </div>
      </Row>
      <Row height="80" hide s={{ hide: false }} />
    </Row>
  );
};
