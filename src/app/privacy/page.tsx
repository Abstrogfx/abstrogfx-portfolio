import { baseURL, home, person } from "@/resources";
import {
  Badge,
  Card,
  Column,
  Heading,
  Line,
  Meta,
  Row,
  Schema,
  SmartLink,
  Text,
} from "@once-ui-system/core";

const privacyMeta = {
  title: `Privacy Policy | ${person.name}`,
  description:
    "Privacy Policy for AbstroGfx (abstrogfx.com), covering contact inquiries, local storage preferences, Cloudflare edge caching, and external platform links.",
  path: "/privacy",
};

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: privacyMeta.title,
    description: privacyMeta.description,
    baseURL: baseURL,
    image: home.image,
    path: privacyMeta.path,
  });
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function PrivacyPage() {
  return (
    <Column maxWidth="m" fillWidth paddingY="24" gap="l" horizontal="center">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={privacyMeta.path}
        title={privacyMeta.title}
        description={privacyMeta.description}
        image={home.image}
        author={{
          name: person.name,
          url: baseURL,
          image: `${baseURL}${person.avatar}`,
        }}
      />

      <Column fillWidth gap="12">
        <Row>
          <Badge
            arrow={false}
            background="brand-alpha-weak"
            onBackground="brand-strong"
            paddingX="12"
            paddingY="4"
            textVariant="label-strong-xs"
          >
            Last updated: December 2026
          </Badge>
        </Row>
        <Heading as="h1" variant="display-strong-m" wrap="balance">
          Privacy Policy
        </Heading>
        <Text variant="body-default-m" onBackground="neutral-weak">
          This Privacy Policy explains how AbstroGfx (&quot;we&quot;, &quot;us&quot;, or
          &quot;our&quot;) handles information when you visit{" "}
          <SmartLink href="https://www.abstrogfx.com">abstrogfx.com</SmartLink> or reach out
          regarding a project.
        </Text>
      </Column>

      <Card
        fillWidth
        padding="l"
        radius="l"
        border="neutral-alpha-weak"
        background="surface"
        direction="column"
        gap="24"
      >
        <Column gap="8">
          <Heading as="h2" variant="heading-strong-l">
            1. Information You Provide via the Contact Form
          </Heading>
          <Text variant="body-default-s" onBackground="neutral-weak">
            When you submit an inquiry through our contact section, you voluntarily provide your
            name, email address, project category (Branding, App, Website, Logo, or Social Media),
            and message details. Submissions are transmitted securely over HTTPS via Web3Forms to{" "}
            <SmartLink href="mailto:contact@abstrogfx.com">contact@abstrogfx.com</SmartLink> solely
            to review your inquiry and reply to you. We never sell, rent, or add inquiry emails to
            unsolicited marketing lists.
          </Text>
        </Column>

        <Line fillWidth background="neutral-alpha-weak" />

        <Column gap="8">
          <Heading as="h2" variant="heading-strong-l">
            2. Cookies &amp; Local Storage
          </Heading>
          <Text variant="body-default-s" onBackground="neutral-weak">
            We keep this portfolio free of third-party advertising trackers and behavioral profiling
            pixels. Your browser&apos;s local storage is used only to remember essential interface
            choices, such as your selected display theme (dark or light mode) and your cookie banner
            preference (&quot;Accept&quot; or &quot;Essential Only&quot;). You can clear local
            storage or revisit the Cookie Notice link in the footer at any time.
          </Text>
        </Column>

        <Line fillWidth background="neutral-alpha-weak" />

        <Column gap="8">
          <Heading as="h2" variant="heading-strong-l">
            3. Hosting, Edge Caching &amp; Media Delivery
          </Heading>
          <Text variant="body-default-s" onBackground="neutral-weak">
            This website is served globally through Cloudflare Pages and Cloudflare Edge Functions
            (and compatible static edge infrastructure such as Vercel). Standard technical request
            data (such as IP address, browser user-agent, and requested URL) is processed
            transiently at the network edge to deliver static pages, cache public artwork previews,
            and protect the site against automated abuse or DDoS traffic.
          </Text>
        </Column>

        <Line fillWidth background="neutral-alpha-weak" />

        <Column gap="8">
          <Heading as="h2" variant="heading-strong-l">
            4. External Links (Telegram, Behance &amp; Social Platforms)
          </Heading>
          <Text variant="body-default-s" onBackground="neutral-weak">
            Our portfolio and Creations exhibition include direct links to external platforms,
            including public Telegram channels (
            <SmartLink href="https://t.me/abstrogfx">t.me/abstrogfx</SmartLink>,{" "}
            @BrutalistArchitecture, @SurrealCubes, and @MinimaMaxima), Behance (
            <SmartLink href="https://www.behance.net/Abstro_Gfx">behance.net/Abstro_Gfx</SmartLink>
            ), LinkedIn, Instagram, and live client demo sites. When you follow an external link,
            your interaction with that platform is governed by its own privacy policy and terms.
          </Text>
        </Column>

        <Line fillWidth background="neutral-alpha-weak" />

        <Column gap="8">
          <Heading as="h2" variant="heading-strong-l">
            5. Your Privacy Rights &amp; Contact
          </Heading>
          <Text variant="body-default-s" onBackground="neutral-weak">
            Under applicable data protection laws (including GDPR and CCPA), you may request access
            to, correction of, or deletion of any personal correspondence you have sent to us. To
            exercise these rights or ask any privacy questions, email{" "}
            <SmartLink href="mailto:contact@abstrogfx.com">contact@abstrogfx.com</SmartLink>.
          </Text>
        </Column>
      </Card>
    </Column>
  );
}
