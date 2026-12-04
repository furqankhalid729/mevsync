import type { Img, Slice, Voice, WorkCard, InsightCard } from "@/types/content";
import { caseStudies } from "@/content/pages/work";
import { articles } from "@/content/pages/insights";

const pic = (seed: string, w: number, h: number, alt: string): Img => ({
  src: `https://picsum.photos/seed/${seed}/${w}/${h}`,
  alt,
  width: w,
  height: h,
});

// Homepage cards are derived from the canonical collections used by the
// detail pages, so every card links to a route that actually exists.
const workCards: WorkCard[] = caseStudies.slice(0, 6).map((c) => ({
  slug: c.slug,
  tag: c.tag,
  client: c.client,
  industry: c.industry,
  summary: c.oneLiner,
  image: c.cover,
}));

const insightCards: InsightCard[] = articles.slice(0, 4).map((a) => ({
  slug: a.slug,
  title: a.title,
  category: a.category,
  readTime: a.readTime,
  image: a.cover,
}));

const voiceSeeds: [string, string, string, string][] = [
  ["Amelia Hart", "CEO, Northwind", "They turned a messy pile of ideas into a story our whole team could repeat. Placeholder quote.", "amelia"],
  ["Jonas Weber", "CTO, Aurora Labs", "The prototype changed how we thought about the product. Placeholder quote.", "jonas"],
  ["Priya Nair", "Founder, Fieldnote", "Working together felt like adding a senior team overnight. Placeholder quote.", "priya"],
  ["Mateo Silva", "COO, Kestrel Energy", "Calm, direct and fast. We shipped more in a quarter than in the year before. Placeholder quote.", "mateo"],
  ["Hana Kobayashi", "CMO, Juniper", "The launch landed in four markets without a single off-brand moment. Placeholder quote.", "hana"],
  ["Samuel Okoye", "Head of Product, Meridian", "They asked the uncomfortable questions early, and it saved us months. Placeholder quote.", "samuel"],
  ["Clara Jensen", "VP Growth, Orbit", "Our conversion rate moved the week the new site went live. Placeholder quote.", "clara"],
  ["Rafael Costa", "Managing Director, Lumen", "A partner that cares about the outcome more than the deliverable. Placeholder quote.", "rafael"],
];

export const voices: Voice[] = voiceSeeds.map(([name, role, quote, seed]) => ({
  name,
  role,
  quote,
  avatar: pic(`voice-${seed}`, 160, 160, `Portrait of ${name}`),
}));

const studio = (city: string, seeds: string[]): { label: string; href: string; images: Img[] } => ({
  label: city,
  href: "/studio",
  images: seeds.map((seed, i) =>
    pic(`studio-${seed}`, 1200, 1000, `Placeholder photo ${i + 1} of the ${city} studio`),
  ),
});

export const studios = [
  studio("Studio North", ["n1", "n2", "n3", "n4", "n5"]),
  studio("Studio South", ["s1", "s2", "s3", "s4", "s5"]),
];

export const home: { slices: Slice[] } = {
  slices: [
    {
      type: "display_text",
      variant: "hero",
      data: {
        title: "Make it matter",
        body: "Mevsync is a placeholder studio for ambitious teams at moments of growth and change. We combine strategy, design and technology to build brands and digital products that move the numbers that count.",
        cta: { label: "See our impact", href: "/impact" },
        scene: "heroGrid",
      },
    },
    {
      type: "marquee",
      variant: "logos",
      title: "The ambitious brands we help move forward.",
      items: caseStudies.map((c) => ({ label: c.client, href: `/work/${c.slug}` })),
    },
    {
      type: "display_text",
      variant: "showreel",
      data: {
        title: "Build clarity",
        body: "Growth raises hard questions. We turn tangled problems into clear priorities, aligned decisions and products people can actually understand and use.",
        cta: { label: "See the outcomes", href: "/impact" },
        image: pic("showreel-poster", 1920, 1080, "Placeholder still from the studio reel"),
      },
    },
    {
      type: "marquee",
      variant: "stats",
      title: "The difference our work makes where it matters.",
      items: [
        { value: "40%", label: "Faster delivery" },
        { value: "35%+", label: "Better retention" },
        { value: "Weeks,", label: "Not months" },
        { value: "1,000+", label: "Deliverables per year" },
        { value: "3x", label: "Longer user sessions" },
        { value: "20+", label: "Awards" },
      ],
    },
    {
      type: "display_text",
      variant: "statement",
      data: {
        eyebrow: "/ What we believe",
        title: "Empower brands",
        body: "We pair strategy with craft so that teams can ship work they are proud of, and keep shipping it long after we leave the room.",
        cta: { label: "See our services", href: "/services" },
        scene: "pointSphere",
      },
    },
    {
      type: "marquee",
      variant: "awards",
      title: "Recognised by the industry. 60+ awards and counting.",
      items: [
        { label: "Design Awards", value: "12", href: "/awards" },
        { label: "Web Honors", value: "8", href: "/awards" },
        { label: "Brand Prize", value: "21", href: "/awards" },
        { label: "Craft Guild", value: "5", href: "/awards" },
        { label: "Digital Medal", value: "14", href: "/awards" },
        { label: "Studio of the Year", value: "3", href: "/awards" },
      ],
    },
    { type: "scroll_anchor", id: "work" },
    {
      type: "card_grid",
      title: "Work",
      subtitle: "what we build.",
      cards: workCards,
      cta: { label: "View all work", href: "/work" },
    },
    {
      type: "display_text",
      variant: "statement",
      data: {
        eyebrow: "/ How we work",
        title: "Align what matters",
        body: "A repeatable method keeps strategy, design and engineering pointed at the same outcome from the first workshop to launch day.",
        cta: { label: "Discover our method", href: "/method" },
        scene: "flowField",
      },
    },
    {
      type: "card_grid_small",
      title: "Insights",
      subtitle: "Ideas, stories and perspectives.",
      cards: insightCards,
      cta: { label: "Explore all insights", href: "/insights" },
    },
    {
      type: "leader_voices",
      title: "Voices",
      subtitle: "From ambitious leaders.",
      voices,
    },
    {
      type: "inspired_by_people",
      title: "Inspired by people",
      subtitle: "The humans behind the work",
      locations: studios,
      body: "Over the years, the people we have met and the projects we have shared have shaped our studio. We keep learning, swapping ideas and finding new ways to work. Placeholder copy.",
      cta: { label: "Explore the studio", href: "/studio" },
    },
  ],
};
