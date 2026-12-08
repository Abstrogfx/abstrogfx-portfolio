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

const termsMeta = {
  title: `Terms of Service | ${person.name}`,
  description:
    "Terms of Service for AbstroGfx (abstrogfx.com), covering intellectual property rights for brand identities, client projects, custom apps, and curated visual artworks.",
  path: "/terms",
};

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: termsMeta.title,
    description: termsMeta.description,
    baseURL: baseURL,
    image: home.image,
    path: termsMeta.path,
  });
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function TermsPage() {
  return (
    <Column maxWidth="m" fillWidth paddingY="24" gap="l" horizontal="center">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={termsMeta.path}
        title={termsMeta.title}
        description={termsMeta.description}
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
          Terms of Service
        </Heading>
        <Text variant="body-default-m" onBackground="neutral-weak">
          By accessing or browsing{" "}
          <SmartLink href="https://www.abstrogfx.com">abstrogfx.com</SmartLink>, you agree to these
          Terms of Service governing the AbstroGfx portfolio and visual archive.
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
            1. Intellectual Property &amp; Portfolio Works
          </Heading>
          <Text variant="body-default-s" onBackground="neutral-weak">
            Unless credited otherwise, all brand identity systems, logos, packaging concepts, UI and
            web designs, custom application interfaces, case study layouts, 3D motion loops, and
            original visual compositions displayed on abstrogfx.com are the intellectual property of
            AbstroGfx. Client names, trademarks, and commissioned deliverables remain the property
            of their respective owners and are showcased strictly for portfolio and editorial
            demonstration.
          </Text>
        </Column>

        <Line fillWidth background="neutral-alpha-weak" />

        <Column gap="8">
          <Heading as="h2" variant="heading-strong-l">
            2. Curated Visual Channels &amp; Restrictions on Reuse
          </Heading>
          <Text variant="body-default-s" onBackground="neutral-weak">
            Works exhibited in the Creations gallery (@BrutalistArchitecture, @SurrealCubes, and
            @MinimaMaxima) are presented for personal viewing and curatorial study only. You may not
            download, rip, hotlink, redistribute, mint, resell, or use any portfolio visuals, brand
            marks, or 3D motion loops for commercial purposes or automated AI/ML dataset scraping
            without prior written permission from AbstroGfx.
          </Text>
        </Column>

        <Line fillWidth background="neutral-alpha-weak" />

        <Column gap="8">
          <Heading as="h2" variant="heading-strong-l">
            3. Project Inquiries &amp; Client Engagements
          </Heading>
          <Text variant="body-default-s" onBackground="neutral-weak">
            Submitting a message through our contact form or via email is an expression of interest
            and does not create a binding agency, design, or software development contract. Formal
            project engagements, deliverables, timelines, and IP transfer terms are governed
            exclusively by a separate written agreement or statement of work agreed upon by both
            parties.
          </Text>
        </Column>

        <Line fillWidth background="neutral-alpha-weak" />

        <Column gap="8">
          <Heading as="h2" variant="heading-strong-l">
            4. External Links &amp; Limitation of Liability
          </Heading>
          <Text variant="body-default-s" onBackground="neutral-weak">
            This website and its contents are provided on an &quot;as is&quot; and &quot;as
            available&quot; basis without warranties of any kind. Links to third-party websites,
            live client demos, Telegram channels, or Behance profiles are provided for convenience;
            AbstroGfx is not responsible for the availability or content of external websites.
          </Text>
        </Column>

        <Line fillWidth background="neutral-alpha-weak" />

        <Column gap="8">
          <Heading as="h2" variant="heading-strong-l">
            5. Contact
          </Heading>
          <Text variant="body-default-s" onBackground="neutral-weak">
            For licensing requests, permissions, or questions regarding these Terms, contact{" "}
            <SmartLink href="mailto:contact@abstrogfx.com">contact@abstrogfx.com</SmartLink>.
          </Text>
        </Column>
      </Card>
    </Column>
  );
}
