"use client";

import { usePathname } from "next/navigation";
import { Fragment } from "react";

import { Fade, Flex, Line, Row, ToggleButton } from "@once-ui-system/core";

import { contact, display, person, routes, work } from "@/resources";
import type { IconName } from "@/resources/icons";
import styles from "./Header.module.scss";
import { ThemeToggle } from "./ThemeToggle";

const navItems: { href: string; icon: IconName; label: string; matchPath?: string }[] = [
  { href: "/#work", icon: "grid", label: work.label, matchPath: "/work" },
  { href: "/creations", icon: "sparkles", label: "Creations", matchPath: "/creations" },
  { href: "/#contact", icon: "email", label: contact.label, matchPath: "/contact" },
];

export const Header = () => {
  const pathname = usePathname() ?? "";

  return (
    <>
      <Fade s={{ hide: true }} fillWidth position="fixed" height="80" zIndex={9} />
      <Fade
        hide
        s={{ hide: false }}
        fillWidth
        position="fixed"
        bottom="0"
        to="top"
        height="80"
        zIndex={9}
      />
      <Row
        fitHeight
        className={styles.position}
        position="sticky"
        as="header"
        zIndex={9}
        fillWidth
        padding="8"
        horizontal="center"
        data-border="rounded"
        s={{
          position: "fixed",
        }}
      >
        <Row paddingLeft="12" fillWidth vertical="center" textVariant="body-default-s">
          {display.location && <Row s={{ hide: true }}>{person.name}</Row>}
        </Row>
        <Row fillWidth horizontal="center">
          <Row
            background="page"
            border="neutral-alpha-weak"
            radius="m-4"
            shadow="l"
            padding="4"
            horizontal="center"
            zIndex={1}
          >
            <Row gap="4" vertical="center" textVariant="body-default-s" suppressHydrationWarning>
              {routes["/"] && (
                <ToggleButton
                  prefixIcon="home"
                  href="/"
                  aria-label="Home"
                  selected={pathname === "/"}
                />
              )}
              <Line background="neutral-alpha-medium" vert maxHeight="24" />
              {navItems.map((item) => (
                <Fragment key={item.href}>
                  <Row s={{ hide: true }}>
                    <ToggleButton
                      prefixIcon={item.icon}
                      href={item.href}
                      label={item.label}
                      selected={Boolean(item.matchPath && pathname.startsWith(item.matchPath))}
                    />
                  </Row>
                  <Row hide s={{ hide: false }}>
                    <ToggleButton
                      prefixIcon={item.icon}
                      href={item.href}
                      aria-label={item.label}
                      selected={Boolean(item.matchPath && pathname.startsWith(item.matchPath))}
                    />
                  </Row>
                </Fragment>
              ))}
              {display.themeSwitcher && (
                <>
                  <Line background="neutral-alpha-medium" vert maxHeight="24" />
                  <ThemeToggle />
                </>
              )}
            </Row>
          </Row>
        </Row>
        <Flex fillWidth horizontal="end" vertical="center" />
      </Row>
    </>
  );
};
