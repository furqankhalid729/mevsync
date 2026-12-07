import type { Img } from "./types";
import type { Faq } from "./faqs";

/**
 * Content for a service detail page (/services/[slug]). Built from the CRM's
 * service entry by toServiceDetail() in lib/crm/mappers.ts.
 */
export interface ServiceDetail {
  /** The service slug. */
  id: string;
  /** "01" etc, from the CRM order. */
  number: string;
  /** Hero headline, without the final full stop. */
  headline: string;
  /** One or two sentences under the headline. */
  intro: string;
  heroImages: Img[];
  overview: { eyebrow: string; title: string; body: string[] };
  /** What the service covers: a numbered grid. */
  features: { title: string; description: string }[];
  process: { step: number; title: string; description: string }[];
  quote: { text: string; name: string; role: string } | null;
  /** Oversized sliding line over the project grid. */
  workTitle: string;
  workBody: string;
  next: { title: string; body: string; cta: { label: string; href: string } };
  /** Images for the two scrolling rows above "More services". */
  gallery: Img[];
  faqs: Faq[];
}
