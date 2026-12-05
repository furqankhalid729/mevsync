import type { Img } from "./types";
import type { Faq } from "./faqs";

/**
 * Content for a service detail page (/services/[slug]). Built from the CRM's
 * service entry by toServiceDetail() in lib/crm/mappers.ts.
 */
export interface ServiceChapter {
  /** Small line above the title, e.g. "What we deliver". */
  eyebrow: string;
  title: string;
  body: string;
  image: Img;
  capabilities: string[];
}

export interface ServiceDetail {
  /** The service slug. */
  id: string;
  /** Hero headline, without the final full stop. */
  headline: string;
  /** Short label left of the headline. */
  kicker: string;
  heroImages: Img[];
  approach: { eyebrow: string; title: string; body: string };
  chapters: ServiceChapter[];
  summary: { eyebrow: string; title: string; body: string };
  quote: { text: string; name: string; role: string } | null;
  closing: string;
  /** Label of the link that scrolls down to the project grid. */
  workCta: string;
  /** Oversized sliding line over the project grid. */
  workTitle: string;
  workBody: string;
  next: { title: string; body: string; cta: string };
  gallery: Img[];
  faqs: Faq[];
}
