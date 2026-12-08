import { Column, Meta, Schema } from "@once-ui-system/core";
import { baseURL, home, person } from "@/resources";
import { CreationsExhibition } from "@/components/creations/CreationsExhibition";

const creationsMeta = {
  title: `Visual Creations & Channels | ${person.name}`,
  description:
    "Curated exhibition across Brutalist Architecture, Surreal Cubes 3D motion loops, and Minima Maxima.",
  path: "/creations",
};

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: creationsMeta.title,
    description: creationsMeta.description,
    baseURL: baseURL,
    image: home.image,
    path: creationsMeta.path,
  });
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function CreationsPage() {
  return (
    <Column maxWidth="l" fillWidth paddingY="12" horizontal="center">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={creationsMeta.path}
        title={creationsMeta.title}
        description={creationsMeta.description}
        image={home.image}
        author={{
          name: person.name,
          url: baseURL,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <CreationsExhibition />
    </Column>
  );
}
