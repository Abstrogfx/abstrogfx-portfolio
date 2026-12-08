import { Column, Meta, Schema } from "@once-ui-system/core";
import { baseURL, home, person, work } from "@/resources";
import { WorkShowcase } from "@/components";

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: work.title,
    description: work.description,
    baseURL: baseURL,
    image: home.image,
    path: work.path,
  });
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function Work() {
  return (
    <Column maxWidth="l" fillWidth paddingTop="24">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={work.path}
        title={work.title}
        description={work.description}
        image={home.image}
        author={{
          name: person.name,
          url: baseURL,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <WorkShowcase />
    </Column>
  );
}
