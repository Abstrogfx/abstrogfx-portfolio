import type {
  About,
  Blog,
  Contact,
  Gallery,
  Home,
  Newsletter,
  Person,
  Social,
  Work,
} from "@/types";
import { Line, Row, Text } from "@once-ui-system/core";

const person: Person = {
  firstName: "Abstrogfx",
  lastName: "",
  name: "Abstrogfx",
  role: "Brand Designer, Marketer & App Builder",
  avatar: "/images/avatar.jpg",
  email: "contact@abstrogfx.com",
  location: "America/New_York",
  languages: ["English"],
  locale: "en",
};

const newsletter: Newsletter = {
  display: false,
  title: <></>,
  description: <></>,
};

const social: Social = [
  {
    name: "LinkedIn",
    icon: "linkedin",
    link: "https://www.linkedin.com",
    essential: true,
  },
  {
    name: "Instagram",
    icon: "instagram",
    link: "https://www.instagram.com",
    essential: true,
  },
  {
    name: "Telegram",
    icon: "telegram",
    link: "https://t.me/abstrogfx",
    essential: true,
  },
  {
    name: "Behance",
    icon: "behance",
    link: "https://www.behance.net/Abstro_Gfx",
    essential: true,
  },
  {
    name: "Email",
    icon: "email",
    link: `mailto:${person.email}`,
    essential: true,
  },
];

const home: Home = {
  path: "/",
  image: "/images/og/home.jpg",
  label: "Home",
  title: "Abstrogfx | Brand Designer, Marketer & App Builder",
  description:
    "Portfolio of Abstrogfx: brand identity systems, custom apps, websites, logos, and social creative.",
  headline: <>Brand identities that lead, digital products that convert.</>,
  featured: {
    display: true,
    title: (
      <Row gap="12" vertical="center">
        <strong className="ml-4">Abstrogfx</strong>
        <Line background="brand-alpha-strong" vert height="20" />
        <Text marginRight="4" onBackground="brand-medium">
          Available for new brand & product work
        </Text>
      </Row>
    ),
    href: "#contact",
  },
  subline: (
    <>
      I&apos;m{" "}
      <Text as="span" size="xl" weight="strong" onBackground="neutral-strong">
        Abstrogfx
      </Text>
      , a{" "}
      <Text as="span" size="xl" weight="strong" onBackground="neutral-strong">
        Brand Designer, Marketer, and App Builder
      </Text>
      . I craft distinctive visual identities first, then back them up with custom apps, websites,
      and growth campaigns.
    </>
  ),
};

const work: Work = {
  path: "/work",
  label: "Work",
  title: "Featured Work",
  description:
    "Brand identity systems, custom apps, websites, logos, and social media design by Abstrogfx.",
};

const contact: Contact = {
  display: true,
  label: "Contact",
  headline: <>Let&apos;s build your brand.</>,
  description: (
    <>Tell me a bit about what you&apos;re working on and I&apos;ll reply with next steps.</>
  ),
  ctaLabel: "Send Message",
  email: person.email,
  availability: "Available for select projects",
};

const about: About = {
  path: "/about",
  label: "About",
  title: `About ${person.name}`,
  description: `${person.name}, ${person.role}`,
  tableOfContent: { display: false, subItems: false },
  avatar: { display: false },
  calendar: { display: false, link: "" },
  intro: { display: false, title: "", description: <></> },
  work: { display: false, title: "", experiences: [] },
  studies: { display: false, title: "", institutions: [] },
  technical: { display: false, title: "", skills: [] },
};

const blog: Blog = {
  path: "/blog",
  label: "Blog",
  title: "Blog",
  description: "",
};

const gallery: Gallery = {
  path: "/gallery",
  label: "Gallery",
  title: "Gallery",
  description: "",
  images: [],
};

export { person, social, newsletter, home, about, blog, work, gallery, contact };
