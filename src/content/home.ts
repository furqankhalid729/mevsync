import type { Img, InsightCard, MarqueeItem, Slice, Voice, WorkCard } from "@/types/content";

/*
 * Home page. Copy is MEVSYNC's own (from mevsync.com) and is hard-coded here;
 * clients, projects and articles come from the CRM and are passed into
 * buildHome() by app/page.tsx.
 */

const pic = (seed: string, w: number, h: number, alt: string): Img => ({
  src: `https://picsum.photos/seed/${seed}/${w}/${h}`,
  alt,
  width: w,
  height: h,
});

/** Client testimonials from mevsync.com. `service` is the CRM service slug they speak to. */
export const testimonials: { company: string; label: string; service: string; quote: string }[] = [
  {
    company: "ICONAF",
    label: "Web design & development",
    service: "website-design",
    quote: "The old site talked about a call centre and still left people unsure who to contact. MevSync rebuilt it in React and Next.js, and enquiries now land in the CRM instead of a shared inbox. That changed how the floor starts the day.",
  },
  {
    company: "OmniGig",
    label: "Software & app development",
    service: "software-app-development",
    quote: "We did not need another brochure. Agents needed an app and organisations needed a dashboard that both talk to the same system. MevSync shipped the Flutter app, the Next.js dashboard, and the FastAPI side that keeps training, matching, and live work together.",
  },
  {
    company: "Pharmacy at SPAR Mouille Point",
    label: "eCommerce",
    service: "ecommerce",
    quote: "People were phoning for repeats, advice, and whether we deliver. The store MevSync built lets them shop by what they need, send a script, and choose delivery or collection at Mouille Point. It feels like the pharmacy, just online.",
  },
  {
    company: "Voodoo Baby Clothing",
    label: "Branding & creative",
    service: "branding",
    quote: "We had a clothing label and a logo that did not survive past Instagram. MevSync built a visual system we can use on the site, the lookbook, and the labels. It finally looks like one brand.",
  },
  {
    company: "INVNT GROUP",
    label: "Digital marketing",
    service: "digital-marketing",
    quote: "Our work is events, and the site was not bringing the next brief in. MevSync cleaned up the story and the pages we send to clients, so the campaigns point at something that looks as considered as the work.",
  },
  {
    company: "Duralux Shades",
    label: "Cloud & infrastructure",
    service: "cloud-security",
    quote: "The shop would crawl every time we added a range. MevSync moved the site onto hosting we can scale, and locked the admin side down properly. Updates go out without us worrying the store will fall over on a busy weekend.",
  },
  {
    company: "Young Engineers",
    label: "AI & automation",
    service: "ai-automation",
    quote: "Parents ask the same few questions before they book a programme. MevSync set the site up so those answers happen automatically, and the team only picks up the ones that need a person. We spend the time in the classroom, not in the inbox.",
  },
];

// LeaderVoices shows the company from the part of `role` after the last comma.
// PLACEHOLDER avatars: swap for client logos or photos.
export const voices: Voice[] = testimonials.map((t, i) => ({
  name: t.company,
  role: `${t.label}, ${t.company}`,
  quote: t.quote,
  avatar: pic(`mevsync-voice-${i + 1}`, 160, 160, ""),
}));

const office = (city: string, nums: number[]): { label: string; images: Img[] } => ({
  label: city,
  images: nums.map((num, i) => ({
    src: `/assets/office/${num}.jpg`,
    alt: `The MEVSYNC ${city} studio, photo ${i + 1}`,
    width: 1600,
    height: 1067,
  })),
});

/** MEVSYNC offices — real studio photos in public/assets/office, split evenly. */
export const studios = [
  office("Dubai", [1, 2, 3, 4]),
  office("Islamabad", [5, 6, 7, 8]),
  office("Cape Town", [9, 10, 11]),
];

/** Text under the office photos (home, impact, contact). */
export const officesBody =
  "One team across Dubai, Islamabad and Cape Town, working with companies in the United States, the UAE, and the United Kingdom. The right partner at the right moment changes everything.";

export const stats: MarqueeItem[] = [
  { value: "100+", label: "Projects shipped" },
  { value: "15", label: "Industries" },
  { value: "30+", label: "Specialists" },
  { value: "5", label: "Years of delivery" },
  { value: "98%", label: "Client satisfaction" },
  { value: "90%", label: "Clients return" },
];

// PLACEHOLDER: not MEVSYNC data. Replace with real recognition or remove the row.
export const awards: MarqueeItem[] = [
  { label: "Design Awards" },
  { label: "Web Honors" },
  { label: "Brand Prize" },
  { label: "Craft Guild" },
  { label: "Digital Medal" },
  { label: "Studio of the Year" },
];

interface HomeData {
  /** Project cards, from the CRM case studies. */
  work: WorkCard[];
}

/** Client logos — real brand marks in public/brand (not the CRM).
    Dimensions are the trimmed (tight) sizes so each logo fits its box evenly. */
const brand = (label: string, file: string, w: number, h: number): MarqueeItem => ({
  label,
  logo: { src: `/brand/${file}.png`, alt: label, width: w, height: h },
});

export const clients: MarqueeItem[] = [
  brand("ICONAF", "iconaf", 184, 52),
  brand("OmniGig", "omnigig-black", 184, 41),
  brand("P3 People", "p3-black", 184, 131),
  brand("Duralux", "duralux-black", 184, 32),
  brand("Beyond the Farm Gates", "beyond-the-farm-gates", 184, 79),
  brand("Hayaat Group", "hayaat-group", 184, 17),
  brand("Never Liked", "never-liked", 183, 36),
  brand("Prison of Memories", "prison-of-memories", 184, 20),
  brand("TaskApp", "taskapp", 184, 42),
  brand("Wahfy", "wahfy", 184, 40),
];

/** Shared section headings — one source of truth so the reusable strips read
    identically on every page (home, services, impact). */
export const clientsTitle = "Our clients. The ambitious businesses we help move forward.";
export const statsTitle =
  "100+ projects across 15 industries, with 30+ specialists and 5 years of delivery.";
export const awardsTitle = "Recognised by the industry. 60+ awards and counting.";

/** The Work card grid, shared by the home and services pages. */
export const workSection = {
  title: "Work",
  subtitle: "What we build.",
  cta: { label: "All projects", href: "/impact" },
} as const;

/** Insights row — hardcoded with local assets in public/assets (not the CRM). */
const insights: InsightCard[] = [
  {
    slug: "standing-out-starts-before-design",
    title: "Standing out starts before the design does",
    category: "Strategy",
    image: {
      src: "/assets/1.jpg",
      alt: "A single highlighted chess queen standing among rows of black pawns",
      width: 1200,
      height: 1800,
    },
  },
  {
    slug: "your-website-is-the-brand",
    title: "Your website is the brand, not just a page",
    category: "Brand",
    image: {
      src: "/assets/3.jpg",
      alt: "A person holding a laptop showing the MEVSYNC website",
      width: 1200,
      height: 1800,
    },
  },
  {
    slug: "cut-through-the-noise",
    title: "Cut through the noise instead of adding to it",
    category: "Marketing",
    image: {
      src: "/assets/10.jpg",
      alt: "A single balloon rising above a pile of megaphones",
      width: 1200,
      height: 1800,
    },
  },
  {
    slug: "momentum-beats-perfection",
    title: "Momentum beats perfection once you start shipping",
    category: "Growth",
    image: {
      src: "/assets/18.jpg",
      alt: "A small boat moving forward, leaving a wake behind it",
      width: 1200,
      height: 1800,
    },
  },
];

export function buildHome({ work }: HomeData): Slice[] {
  const slices: (Slice | false)[] = [
    {
      type: "display_text",
      variant: "hero",
      data: {
        title: "Nothing Moves Forward in Isolation",
        body: "We help ambitious businesses turn bold ideas into digital experiences. MEVSYNC builds websites, software, AI, brands, and stores for companies in the United States, the UAE, and the United Kingdom.",
        cta: { label: "Book a free call", href: "/contact" },
        scene: "pointKnot",
      },
    },
    clients.length > 0 && {
      type: "marquee",
      variant: "logos",
      title: clientsTitle,
      items: clients,
    },
    {
      type: "display_text",
      variant: "showreel",
      data: {
        title: "Evolve with it",
        body: "Your business is evolving. Your digital foundation should evolve with it. MevSync is a strategic technology and creative partner for businesses ready to build, transform, and grow.",
        cta: { label: "See the outcomes", href: "/impact" },
        image: pic("showreel-poster", 1920, 1080, "Placeholder still from the studio reel"),
      },
    },
    {
      type: "marquee",
      variant: "stats",
      title: statsTitle,
      items: stats,
    },
    {
      type: "display_text",
      variant: "statement",
      data: {
        eyebrow: "/ Who we work with",
        title: "Empower brands",
        body: "We work with ambitious B2B startups, scaling tech companies, and established businesses whose vision for growth is ahead of their current digital capabilities.",
        cta: { label: "See our services", href: "/services" },
        scene: "pointSphere",
      },
    },
    {
      type: "marquee",
      variant: "awards",
      title: awardsTitle,
      items: awards,
    },
    { type: "scroll_anchor", id: "work" },
    work.length > 0 && {
      type: "card_grid",
      title: workSection.title,
      subtitle: workSection.subtitle,
      cards: work,
      cta: workSection.cta,
    },
    {
      type: "display_text",
      variant: "statement",
      data: {
        eyebrow: "/ How we work",
        title: "Align what matters",
        body: "Strategy, design, and engineering stay with one MEVSYNC team, so the site, the product, and the brand are planned together and built around the business goal.",
        cta: { label: "How we work", href: "/faqs#about" },
        scene: "flowField",
      },
    },
    insights.length > 0 && {
      type: "card_grid_small",
      title: "Insights",
      subtitle: "Ideas from the work.",
      cards: insights,
    },
    {
      type: "leader_voices",
      title: "Voices",
      subtitle: "From the clients we build with.",
      voices,
    },
    {
      type: "inspired_by_people",
      title: "Inspired by people",
      subtitle: "The team behind the work",
      locations: studios,
      body: officesBody,
      cta: { label: "Let's talk", href: "/contact" },
    },
  ];
  return slices.filter((s): s is Slice => s !== false);
}
