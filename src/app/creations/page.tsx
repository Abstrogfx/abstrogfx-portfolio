import { CreationsExhibition } from "@/components/creations/CreationsExhibition";
import { baseURL, home, person } from "@/resources";
import { Column, Meta, Schema } from "@once-ui-system/core";

const creationsMeta = {
  title: `Visual Creations & Generative AI Art | ${person.name}`,
  description:
    "Generative AI artworks, minimalist compositions, brutalist architectural studies, and surreal 3D motion loops curated across Minima Maxima, Brutalist Architecture, and Surreal Cubes.",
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
