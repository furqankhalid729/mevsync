import { picsum, type Img, type Stat } from "./types";

export interface CaseStudy {
  slug: string;
  client: string;
  tag: string;
  industry: string;
  oneLiner: string;
  year: string;
  services: string[];
  cover: Img;
  overview: string;
  challenge: string;
  approach: string;
  outcome: string;
  stats: Stat[];
  gallery: Img[];
  quote: { text: string; name: string; role: string };
}

interface Seed {
  slug: string;
  client: string;
  tag: string;
  industry: string;
  oneLiner: string;
  year: string;
  services: string[];
  stats: Stat[];
  quote: { text: string; name: string; role: string };
}

function build(s: Seed): CaseStudy {
  const g = (n: number, w = 1600, h = 1000) =>
    picsum(`${s.slug}-${n}`, w, h, `${s.client} project visual ${n}`);
  return {
    ...s,
    cover: picsum(`${s.slug}-cover`, 1920, 1200, `${s.client} cover image`),
    overview: `${s.client} came to Mevsync with a clear ambition and an unclear path. ${s.oneLiner} Over several months we worked as one team with their leadership, shaping the strategy, the identity and the product experience as a single system.`,
    challenge: `The category was crowded and ${s.client} looked like everyone else. Internal teams moved at different speeds, and every touchpoint told a slightly different story. We needed one idea that could scale from a launch film to a settings screen.`,
    approach: `We started with a two-week discovery sprint, then built a modular system of language, motion and components. Prototypes went in front of real customers every week, so decisions were made on evidence rather than opinion.`,
    outcome: `The new system shipped in phases and was adopted across every channel. ${s.client} now ships new work faster, with a consistent voice, and has measurable gains in the metrics that matter most to the business.`,
    gallery: [g(1, 1600, 1100), g(2, 1200, 1500), g(3, 1200, 1500), g(4, 1800, 1000)],
  };
}

export const caseStudies: CaseStudy[] = [
  build({
    slug: "northwind-logistics",
    client: "Northwind",
    tag: "Brand + Digital",
    industry: "Logistics",
    oneLiner: "A freight network that finally looks as fast as it moves.",
    year: "2025",
    services: ["Branding", "Digital"],
    stats: [
      { value: 42, suffix: "%", label: "Faster quoting" },
      { value: 3, suffix: "x", label: "Organic traffic" },
      { value: 12, label: "Markets launched" },
    ],
    quote: {
      text: "Mevsync gave us a story our drivers and our board could both repeat.",
      name: "Ines Carvalho",
      role: "CMO, Northwind",
    },
  }),
  build({
    slug: "aurora-labs",
    client: "Aurora Labs",
    tag: "Product",
    industry: "Health",
    oneLiner: "Turning lab data into a calm, trustworthy patient experience.",
    year: "2025",
    services: ["Digital", "Labs"],
    stats: [
      { value: 68, suffix: "%", label: "Fewer support tickets" },
      { value: 4.8, label: "App store rating" },
      { value: 1, suffix: "M+", label: "Reports delivered" },
    ],
    quote: {
      text: "They treated the interface as clinical infrastructure, not decoration.",
      name: "Dr. Mateo Silva",
      role: "Founder, Aurora Labs",
    },
  }),
  build({
    slug: "helio-bank",
    client: "Helio Bank",
    tag: "Brand + Product",
    industry: "Finance",
    oneLiner: "A neobank identity built around clarity, not jargon.",
    year: "2024",
    services: ["Branding", "Digital"],
    stats: [
      { value: 35, suffix: "%", label: "Better retention" },
      { value: 250, suffix: "k", label: "New accounts" },
      { value: 6, label: "Weeks to launch" },
    ],
    quote: {
      text: "Our customers stopped asking what we do and started telling friends.",
      name: "Lucas Moreau",
      role: "CEO, Helio Bank",
    },
  }),
  build({
    slug: "verde-energy",
    client: "Verde Energy",
    tag: "Brand",
    industry: "Energy",
    oneLiner: "Making the energy transition feel local, warm and possible.",
    year: "2024",
    services: ["Branding"],
    stats: [
      { value: 2.4, suffix: "x", label: "Brand recall" },
      { value: 18, label: "Countries" },
      { value: 90, suffix: "%", label: "Internal adoption" },
    ],
    quote: {
      text: "For the first time, our engineers and our marketers share a vocabulary.",
      name: "Sofia Lindqvist",
      role: "Head of Brand, Verde Energy",
    },
  }),
  build({
    slug: "kite-commerce",
    client: "Kite Commerce",
    tag: "Digital",
    industry: "Retail",
    oneLiner: "A storefront that converts on a train, in a tunnel, on 3G.",
    year: "2025",
    services: ["Digital", "Boost"],
    stats: [
      { value: 28, suffix: "%", label: "Conversion lift" },
      { value: 1.1, suffix: "s", label: "Largest paint" },
      { value: 3, suffix: "x", label: "Session length" },
    ],
    quote: {
      text: "Performance became a brand feature. Sales followed.",
      name: "Amir Haddad",
      role: "VP Growth, Kite Commerce",
    },
  }),
  build({
    slug: "lumen-museum",
    client: "Lumen Museum",
    tag: "Experience",
    industry: "Culture",
    oneLiner: "A living identity for a museum that never repeats itself.",
    year: "2023",
    services: ["Branding", "Labs"],
    stats: [
      { value: 55, suffix: "%", label: "More visitors under 30" },
      { value: 14, label: "Exhibitions" },
      { value: 7, label: "Design awards" },
    ],
    quote: {
      text: "The identity behaves like the collection: always changing, always itself.",
      name: "Hanna Weiss",
      role: "Director, Lumen Museum",
    },
  }),
  build({
    slug: "orbit-mobility",
    client: "Orbit Mobility",
    tag: "Product + Boost",
    industry: "Logistics",
    oneLiner: "A fleet app drivers actually open before they open the engine.",
    year: "2024",
    services: ["Digital", "Boost"],
    stats: [
      { value: 40, suffix: "%", label: "Faster delivery" },
      { value: 92, suffix: "%", label: "Weekly active drivers" },
      { value: 9, label: "Months to scale" },
    ],
    quote: {
      text: "They shipped the first usable build in three weeks and never slowed down.",
      name: "Pedro Alvarez",
      role: "CTO, Orbit Mobility",
    },
  }),
  build({
    slug: "sprout-foods",
    client: "Sprout Foods",
    tag: "Brand + Packaging",
    industry: "Retail",
    oneLiner: "Shelf presence for a plant-based brand with no shelf budget.",
    year: "2023",
    services: ["Branding", "Boost"],
    stats: [
      { value: 5, suffix: "x", label: "Retail doors" },
      { value: 31, suffix: "%", label: "Repeat purchase" },
      { value: 1, suffix: "st", label: "Category in 2 regions" },
    ],
    quote: {
      text: "We went from unknown to unmissable in one packaging cycle.",
      name: "Clara Beaumont",
      role: "Co-founder, Sprout Foods",
    },
  }),
];

export const industries = Array.from(new Set(caseStudies.map((c) => c.industry)));

export function getCase(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}

export function getNextCase(slug: string): CaseStudy {
  const i = caseStudies.findIndex((c) => c.slug === slug);
  return caseStudies[(i + 1) % caseStudies.length];
}
