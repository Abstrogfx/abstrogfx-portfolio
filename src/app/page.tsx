import {
  Badge,
  Button,
  Column,
  Heading,
  Meta,
  RevealFx,
  Row,
  Schema,
  Text,
} from "@once-ui-system/core";
import { baseURL, home, person } from "@/resources";
import { ContactSection, CreationsTeaser, WorkShowcase } from "@/components";

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: home.title,
    description: home.description,
    baseURL: baseURL,
    path: home.path,
    image: home.image,
  });
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function Home() {
  return (
    <Column maxWidth="l" gap="xl" paddingY="12" horizontal="center">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        image={home.image}
        author={{
          name: person.name,
          url: baseURL,
          image: `${baseURL}${person.avatar}`,
        }}
      />

      {/* Hero Section */}
      <Column fillWidth horizontal="center" gap="m" paddingY="l">
        <Column maxWidth="m" horizontal="center" align="center">
          {home.featured.display && (
            <RevealFx
              fillWidth
              horizontal="center"
              paddingTop="16"
              paddingBottom="24"
              paddingLeft="12"
            >
              <Badge
                background="brand-alpha-weak"
                paddingX="12"
                paddingY="4"
                onBackground="neutral-strong"
                textVariant="label-default-s"
                arrow={false}
                href={home.featured.href}
              >
                <Row paddingY="2">{home.featured.title}</Row>
              </Badge>
            </RevealFx>
          )}
          <RevealFx translateY="4" fillWidth horizontal="center" paddingBottom="16">
            <Heading wrap="balance" variant="display-strong-l" align="center">
              {home.headline}
            </Heading>
          </RevealFx>
          <RevealFx translateY="8" delay={150} fillWidth horizontal="center" paddingBottom="32">
            <Text
              wrap="balance"
              onBackground="neutral-weak"
              variant="heading-default-xl"
              align="center"
            >
              {home.subline}
            </Text>
          </RevealFx>
          <RevealFx paddingTop="8" delay={300} horizontal="center">
            <Row gap="12" wrap horizontal="center">
              <Button href="#work" variant="primary" size="m" arrowIcon>
                Explore Branding
              </Button>
              <Button href="#contact" variant="secondary" size="m" prefixIcon="email">
                Start a Project
              </Button>
            </Row>
          </RevealFx>
        </Column>
      </Column>

      {/* Work Section */}
      <RevealFx translateY="16" delay={400} fillWidth>
        <WorkShowcase />
      </RevealFx>

      {/* Creations Exhibition Teaser */}
      <RevealFx translateY="16" delay={450} fillWidth>
        <CreationsTeaser />
      </RevealFx>

      {/* Contact Section */}
      <RevealFx translateY="16" delay={500} fillWidth>
        <ContactSection />
      </RevealFx>
    </Column>
  );
}
