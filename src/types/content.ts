export interface Link {
  label: string;
  href: string;
}

export interface Img {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface DisplayText {
  eyebrow?: string;
  title: string;
  body?: string;
  cta?: Link;
  /** Optional WebGL backdrop (hero / statement). */
  scene?: "heroGrid" | "heroTerrain" | "pointSphere" | "pointKnot" | "aurora" | "flowField" | "globe";
  /** Showreel poster / still. */
  image?: Img;
  /** Optional video source; plays muted while in view. */
  videoSrc?: string;
}

export interface MarqueeItem {
  label: string;
  /** Big figure shown above the label (stats variant). */
  value?: string;
  href?: string;
  /** Brand logo image (client marquee). Falls back to a glyph + wordmark. */
  logo?: Img;
}

export interface WorkCard {
  slug: string;
  tag: string;
  client: string;
  industry: string;
  summary: string;
  image: Img;
  /** Optional hover-to-play clip. Left undefined for placeholders. */
  videoSrc?: string;
}

/** A single project page (/impact/[slug]), built from a CRM case study. */
export interface CaseStudyDetail {
  slug: string;
  title: string;
  tag: string;
  client: string;
  industry: string;
  location: string;
  year?: number;
  excerpt: string;
  cover: Img;
  gallery: Img[];
  testimonial?: { quote: string; author: string; role: string };
}

export interface InsightCard {
  slug: string;
  title: string;
  category: string;
  readTime?: string;
  image: Img;
}

export interface Voice {
  name: string;
  role: string;
  quote: string;
  avatar: Img;
}

export type Slice =
  | { type: "display_text"; variant: "hero" | "showreel" | "statement"; data: DisplayText }
  | { type: "marquee"; variant: "logos" | "stats" | "awards"; title?: string; items: MarqueeItem[] }
  | { type: "card_grid"; title: string; subtitle?: string; cards: WorkCard[]; cta?: Link }
  | { type: "card_grid_small"; title: string; subtitle?: string; cards: InsightCard[]; cta?: Link }
  | { type: "leader_voices"; title: string; subtitle?: string; voices: Voice[] }
  | {
      type: "inspired_by_people";
      title: string;
      subtitle?: string;
      /** One image slider per studio location. */
      locations: { label: string; href?: string; images: Img[] }[];
      body?: string;
      cta?: Link;
    }
  | { type: "vertical_spacing"; size: 72 | 100 | 152 | 200 | 256 }
  | { type: "scroll_anchor"; id: string };
