import { picsum, type Img } from "./types";

export type Block =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "quote"; text: string; cite?: string }
  | { type: "image"; image: Img; caption?: string }
  | { type: "list"; items: string[]; ordered?: boolean };

export interface Article {
  slug: string;
  title: string;
  category: string;
  /** Static, pre-formatted string (never computed at render time). */
  date: string;
  readTime: string;
  excerpt: string;
  cover: Img;
  body: Block[];
}

interface Seed {
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  excerpt: string;
  points: string[];
}

function build(s: Seed): Article {
  return {
    slug: s.slug,
    title: s.title,
    category: s.category,
    date: s.date,
    readTime: s.readTime,
    excerpt: s.excerpt,
    cover: picsum(`${s.slug}-cover`, 1600, 1000, s.title),
    body: [
      { type: "paragraph", text: s.excerpt },
      { type: "paragraph", text: "Most teams treat this as a late-stage polish problem. In our experience it is the opposite: the earlier you make the decision explicit, the cheaper every later decision becomes. What follows is the short version of what we have learned across dozens of placeholder engagements." },
      { type: "heading", text: "Start with the constraint" },
      { type: "paragraph", text: "Constraints are not the enemy of ambitious work. A fixed launch date, a small team or a hard performance budget forces choices, and choices are what give a brand or product its shape." },
      { type: "image", image: picsum(`${s.slug}-body`, 1600, 900, `Illustration for ${s.title}`), caption: "Placeholder imagery for illustration only." },
      { type: "heading", text: "Three habits that compound" },
      { type: "list", ordered: true, items: s.points },
      { type: "quote", text: "If you cannot explain the decision in one sentence, you have not made it yet.", cite: "Mevsync studio principle" },
      { type: "heading", text: "Where to go from here" },
      { type: "paragraph", text: "Pick one habit and try it for a single sprint. Measure what changes, share it with the team and keep what works. Small, visible wins build the trust that bigger bets depend on." },
    ],
  };
}

export const articles: Article[] = [
  build({
    slug: "designing-for-speed",
    title: "Designing for speed: why fast brands feel trustworthy",
    category: "Digital",
    date: "March 12, 2025",
    readTime: "6 min read",
    excerpt: "Perceived performance shapes brand perception more than any logo refresh. Here is how we budget for it from day one.",
    points: ["Set a performance budget before the first wireframe.", "Design loading states as real moments, not afterthoughts.", "Review real-device metrics in every sprint demo."],
  }),
  build({
    slug: "brand-systems-that-scale",
    title: "Brand systems that scale past the launch deck",
    category: "Branding",
    date: "February 20, 2025",
    readTime: "8 min read",
    excerpt: "A brand is only as strong as the tenth person who has to use it without asking for help.",
    points: ["Document the why next to every rule.", "Ship components, not only guidelines.", "Appoint an owner for the system, not just the logo."],
  }),
  build({
    slug: "prototyping-with-real-data",
    title: "Prototype with real data or do not prototype at all",
    category: "Labs",
    date: "January 30, 2025",
    readTime: "5 min read",
    excerpt: "Lorem-ipsum prototypes hide the hardest design problems. Real data surfaces them in the first hour.",
    points: ["Collect a messy sample from production on day one.", "Design the empty, overflow and error states first.", "Test with the ugliest record, not the average one."],
  }),
  build({
    slug: "the-two-week-discovery",
    title: "The two-week discovery that replaced our six-month roadmap",
    category: "Strategy",
    date: "December 9, 2024",
    readTime: "7 min read",
    excerpt: "Short, sharp discovery beats long, vague planning. A look at the format we run with every new partner.",
    points: ["Interview five customers and five skeptics.", "Write the press release before the brief.", "Agree on the single metric that decides success."],
  }),
  build({
    slug: "motion-with-purpose",
    title: "Motion with purpose: animation that earns its milliseconds",
    category: "Digital",
    date: "November 18, 2024",
    readTime: "6 min read",
    excerpt: "Every animation costs attention. We use a simple test to decide which ones stay.",
    points: ["Animate to explain, never to decorate.", "Respect reduced-motion as a first-class design.", "Cap durations and reuse a small set of easings."],
  }),
  build({
    slug: "launching-in-new-markets",
    title: "Launching in new markets without losing your voice",
    category: "Strategy",
    date: "October 2, 2024",
    readTime: "9 min read",
    excerpt: "Localization is not translation. How to keep a distinct tone when the audience, language and culture change.",
    points: ["Define what must never change, and what can flex.", "Work with local writers from the first draft.", "Measure brand recall per market, not globally."],
  }),
];

export const articleCategories = Array.from(new Set(articles.map((a) => a.category)));

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function getRelated(slug: string, count = 3): Article[] {
  const current = getArticle(slug);
  const others = articles.filter((a) => a.slug !== slug);
  others.sort((a, b) => Number(b.category === current?.category) - Number(a.category === current?.category));
  return others.slice(0, count);
}
