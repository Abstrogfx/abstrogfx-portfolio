"use client";

import { FormEvent, useState } from "react";
import {
  Background,
  Badge,
  Button,
  Column,
  Heading,
  Icon,
  Input,
  Opacity,
  Row,
  Select,
  SmartLink,
  SpacingToken,
  Text,
  Textarea,
} from "@once-ui-system/core";
import { contact, newsletterForm } from "@/resources";
import styles from "./ContactSection.module.scss";

const WEB3FORMS_ACCESS_KEY = "4402c856-059e-47f9-b854-f2f41c750c6c";

const PROJECT_TYPE_OPTIONS = [
  { label: "Branding", value: "Branding" },
  { label: "App", value: "App" },
  { label: "Website", value: "Website" },
  { label: "Logo", value: "Logo" },
  { label: "Social Media", value: "Social Media" },
];

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("Branding");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!contact.display) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || !email.trim() || !projectType || !message.trim()) {
      setErrorMsg("Please fill out all fields before sending.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name: name.trim(),
          email: email.trim(),
          project_type: projectType,
          subject: `New ${projectType} inquiry from ${name.trim()}`,
          message: message.trim(),
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setSubmitted(true);
        setName("");
        setEmail("");
        setProjectType("Branding");
        setMessage("");
      } else {
        setErrorMsg(
          typeof data?.message === "string"
            ? data.message
            : "Could not send message right now. Please email directly.",
        );
      }
    } catch {
      setErrorMsg("Network error while sending. Please try again or email directly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Column
      id="contact"
      overflow="hidden"
      fillWidth
      padding="xl"
      radius="l"
      marginBottom="m"
      horizontal="center"
      align="center"
      background="surface"
      border="neutral-alpha-weak"
      gap="24"
    >
      <Background
        top="0"
        position="absolute"
        mask={{
          x: newsletterForm.effects.mask.x,
          y: newsletterForm.effects.mask.y,
          radius: newsletterForm.effects.mask.radius,
          cursor: newsletterForm.effects.mask.cursor,
        }}
        gradient={{
          display: newsletterForm.effects.gradient.display,
          opacity: newsletterForm.effects.gradient.opacity as Opacity,
          x: newsletterForm.effects.gradient.x,
          y: newsletterForm.effects.gradient.y,
          width: newsletterForm.effects.gradient.width,
          height: newsletterForm.effects.gradient.height,
          tilt: newsletterForm.effects.gradient.tilt,
          colorStart: newsletterForm.effects.gradient.colorStart,
          colorEnd: newsletterForm.effects.gradient.colorEnd,
        }}
        dots={{
          display: newsletterForm.effects.dots.display,
          opacity: newsletterForm.effects.dots.opacity as Opacity,
          size: newsletterForm.effects.dots.size as SpacingToken,
          color: newsletterForm.effects.dots.color,
        }}
      />

      <Column
        style={{ position: "relative", maxWidth: "34rem" }}
        gap="12"
        horizontal="center"
        align="center"
      >
        {contact.availability && (
          <Badge
            arrow={false}
            background="brand-alpha-weak"
            onBackground="neutral-strong"
            paddingX="12"
            paddingY="4"
          >
            {contact.availability}
          </Badge>
        )}

        <Heading as="h2" variant="display-strong-xs" wrap="balance" align="center">
          {contact.headline}
        </Heading>

        <Text variant="body-default-m" onBackground="neutral-weak" wrap="balance" align="center">
          {contact.description} Or reach out directly at{" "}
          <SmartLink href={`mailto:${contact.email}`}>{contact.email}</SmartLink>.
        </Text>
      </Column>

      {submitted ? (
        <div className={styles.successState} role="status" aria-live="polite">
          <Column gap="12" horizontal="center" align="center">
            <div className={styles.successIconCircle}>
              <Icon name="check" size="m" onBackground="brand-strong" />
            </div>
            <Heading as="h3" variant="heading-strong-l" align="center">
              Message sent! I&apos;ll get back to you soon.
            </Heading>
            <Button
              variant="secondary"
              size="s"
              onClick={() => {
                setSubmitted(false);
                setErrorMsg(null);
              }}
            >
              Send another message
            </Button>
          </Column>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className={styles.formWrap} noValidate>
          <Column gap="16" fillWidth>
            <div className={styles.formGrid}>
              <Input
                id="contact-name"
                name="name"
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                focusRing
              />
              <Input
                id="contact-email"
                name="email"
                type="email"
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                focusRing
              />
            </div>

            <Select
              id="contact-project-type"
              label="Project Type"
              value={projectType}
              onSelect={(val) => setProjectType(String(val))}
              options={PROJECT_TYPE_OPTIONS}
              suffix={<Icon name="chevronDown" size="xs" onBackground="neutral-weak" />}
              fillWidth
              focusRing
            />

            <Textarea
              id="contact-message"
              name="message"
              label="Message"
              lines={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              focusRing
            />

            {errorMsg && (
              <Text variant="body-default-s" onBackground="danger-strong" align="center">
                {errorMsg}
              </Text>
            )}

            <Row horizontal="end" fillWidth paddingTop="4">
              <Button
                type="submit"
                variant="primary"
                size="m"
                loading={submitting}
                disabled={submitting}
                fillWidth
                arrowIcon
              >
                {submitting ? "Sending..." : contact.ctaLabel}
              </Button>
            </Row>
          </Column>
        </form>
      )}
    </Column>
  );
}
