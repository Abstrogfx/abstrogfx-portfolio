import { ContactSection } from "@/components";
import { baseURL, contact, home, person } from "@/resources";
import { Column, Meta, Schema } from "@once-ui-system/core";

const contactMeta = {
  title: `${contact.label} | ${person.name}`,
  description:
    "Start a brand identity, custom app, website, or creative direction project with AbstroGfx.",
  path: "/contact",
};

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: contactMeta.title,
    description: contactMeta.description,
    baseURL: baseURL,
    image: home.image,
    path: contactMeta.path,
  });
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function ContactPage() {
  return (
    <Column maxWidth="l" fillWidth paddingY="24" horizontal="center">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={contactMeta.path}
        title={contactMeta.title}
        description={contactMeta.description}
        image={home.image}
        author={{
          name: person.name,
          url: baseURL,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <ContactSection />
    </Column>
  );
}
