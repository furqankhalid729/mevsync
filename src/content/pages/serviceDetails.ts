import { picsum, type Img } from "./types";

/**
 * Content for a service detail page (/services/[slug]). One entry per
 * service; the page template renders every section from this shape, so a new
 * service only needs a new entry here. Copy and images are placeholders.
 */
export interface ServiceChapter {
  /** Small line above the title, e.g. "Define what the brand stands for". */
  eyebrow: string;
  title: string;
  body: string;
  image: Img;
  capabilities: string[];
}

export interface ServiceDetail {
  /** Matches the id in services.ts and the URL slug. */
  id: string;
  /** Hero headline, without the final full stop. */
  headline: string;
  /** Short label left of the headline, e.g. "Strategy & brand identity". */
  kicker: string;
  heroImages: Img[];
  approach: { eyebrow: string; title: string; body: string };
  chapters: ServiceChapter[];
  summary: { eyebrow: string; title: string; body: string };
  quote: { text: string; name: string; role: string };
  closing: string;
  /** "See branding in action". */
  workCta: string;
  /** Oversized sliding line over the project grid. */
  workTitle: string;
  workBody: string;
  /** Which case studies to show: matches against the case study tag. */
  workTag: string;
  next: { title: string; body: string; cta: string };
  gallery: Img[];
}

const img = (seed: string, alt: string, w = 1400, h = 1100) => picsum(seed, w, h, alt);
const gallery = (prefix: string, n: number): Img[] =>
  Array.from({ length: n }, (_, i) => picsum(`${prefix}-${i + 1}`, 600, 600, `Placeholder project detail ${i + 1}`));

export const serviceDetails: ServiceDetail[] = [
  {
    id: "branding",
    headline: "Branding: built around what makes you distinct",
    kicker: "Strategy & brand identity",
    heroImages: [1, 2, 3, 4].map((n) => img(`branding-hero-${n}`, `Placeholder branding project collage ${n} of 4`)),
    approach: {
      eyebrow: "Our approach to branding",
      title: "A brand should make everything clearer",
      body: "A strong brand gives a business a clear direction. We connect strategy, identity, voice and experience around one shared idea, so teams can make decisions with confidence and people can see what makes the brand different.",
    },
    chapters: [
      {
        eyebrow: "Define what the brand stands for",
        title: "Strategy",
        body: "Clarity starts with understanding the business, the people it serves and the change it wants to make. We turn that into a strategic foundation: an idea the brand can own, a position to build from and principles that guide every decision after.",
        image: img("branding-strategy", "Placeholder: strategy workshop materials"),
        capabilities: ["Discovery workshops", "Positioning", "Brand strategy", "Audience definition", "Communication strategy", "Brand architecture"],
      },
      {
        eyebrow: "Turn meaning into a recognisable system",
        title: "Identity",
        body: "Identity gives strategy a shape people can recognise. We design visual systems that translate the brand idea into a distinctive language, from logo and type to colour, imagery and illustration, built to flex as the business grows.",
        image: img("branding-identity", "Placeholder: identity system applications"),
        capabilities: ["Naming", "Typography", "Brand identity", "Colour systems", "Visual identity", "Illustration", "Art direction", "Iconography"],
      },
      {
        eyebrow: "Give the brand a voice and personality",
        title: "Expression",
        body: "We shape how the brand speaks, moves and tells stories. Messaging, imagery and motion give it a consistent personality in every format, so people recognise it before they see the logo.",
        image: img("branding-expression", "Placeholder: brand motion and photography"),
        capabilities: ["Tone of voice", "3D design", "Messaging", "Photography direction", "Copywriting", "Motion design"],
      },
      {
        eyebrow: "Bring the brand to life everywhere",
        title: "Activation",
        body: "A strong system keeps every touchpoint consistent while leaving teams room to create. We extend the brand into the places people meet it, with applications, tools and guidelines that work in physical and digital spaces alike.",
        image: img("branding-activation", "Placeholder: brand applied to packaging and signage"),
        capabilities: ["Brand guidelines", "Packaging", "Templates and toolkits", "Signage and spaces", "Campaign assets", "Launch support"],
      },
    ],
    summary: {
      eyebrow: "Bringing it all together",
      title: "A brand works when everything tells the same story",
      body: "Strategy, identity, voice and applications work as one system. Each expression reinforces the same idea, giving teams a clear foundation to use the brand well and evolve it as the business changes.",
    },
    quote: {
      text: "The strongest brands give every part of a business one idea to move around. That clarity is what turns an identity into meaning.",
      name: "Ava Mercer",
      role: "Founder & Creative Director, Mevsync",
    },
    closing:
      "Brands keep moving as products evolve, teams grow and audiences change. A strong brand system gives that evolution a clear foundation, so every new expression feels connected to the same story.",
    workCta: "See branding in action",
    workTitle: "Built to mean something",
    workBody: "Different companies, categories and ambitions. One principle: build a brand people can understand, recognise and believe in.",
    workTag: "Brand",
    next: {
      title: "Let's build what's next for your brand",
      body: "We work with your team to define what the brand needs and bring it to life through strategy, identity and communication. Tell us what you have in mind.",
      cta: "Let's talk about your brand",
    },
    gallery: gallery("branding-gallery", 16),
  },
];

export function getServiceDetail(id: string): ServiceDetail | undefined {
  return serviceDetails.find((s) => s.id === id);
}
