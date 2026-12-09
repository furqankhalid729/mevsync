import type { CaseStudyDetail, Img, InsightCard, MarqueeItem, WorkCard } from "@/types/content";
import type { Service } from "@/content/pages/services";
import type { ServiceDetail } from "@/content/pages/serviceDetails";
import type { FaqGroup } from "@/content/pages/faqs";
import { testimonials } from "@/content/home";
import { mediaUrl } from "./client";
import type { CrmBlock, CrmBlog, CrmCaseStudy, CrmMedia, CrmService } from "./types";

/* Converts CRM entries into the shapes the page components already use. */

export function toImg(m: CrmMedia | null | undefined, alt = ""): Img | null {
  if (!m?.url) return null;
  return { src: mediaUrl(m.url), alt: m.alternativeText || alt, width: m.width ?? 1600, height: m.height ?? 1000 };
}

const imgs = (list: (CrmMedia | null | undefined)[], alt: string) =>
  list.map((m) => toImg(m, alt)).filter((i): i is Img => i !== null);

const unique = (list: Img[]) => [...new Map(list.map((i) => [i.src, i])).values()];

/** Plain text of one block. */
const text = (b: CrmBlock) =>
  (b.children ?? []).map((c) => c.text ?? (c.children ?? []).map((g) => g.text ?? "").join("")).join("");

/** Rich text as ordered { heading | paragraph } items. */
export function readBlocks(blocks: CrmBlock[] | null | undefined) {
  return (blocks ?? [])
    .map((b) => ({ heading: b.type === "heading", text: text(b).trim() }))
    .filter((b) => b.text);
}

/** Most specific category: the last one ("eCommerce" over "Web Design"). */
const tagOf = (c: CrmCaseStudy) => c.categories?.at(-1)?.name ?? "Project";

/* ----- case studies ----- */

export function toWorkCard(c: CrmCaseStudy): WorkCard | null {
  const image = toImg(c.coverImage, c.title);
  if (!image) return null;
  return {
    slug: c.slug,
    tag: tagOf(c),
    client: c.clientName || c.title,
    industry: c.subtitle || c.clientIndustry || "",
    summary: c.excerpt ?? "",
    image,
  };
}

export const toWorkCards = (list: CrmCaseStudy[], limit?: number) =>
  list.map(toWorkCard).filter((c): c is WorkCard => c !== null).slice(0, limit);

/** Full project page for /impact/[slug]. */
export function toCaseStudyDetail(c: CrmCaseStudy): CaseStudyDetail | null {
  const cover = toImg(c.coverImage, c.title);
  if (!cover) return null;
  const t = c.testimonial;
  return {
    slug: c.slug,
    title: c.title,
    tag: tagOf(c),
    client: c.clientName || c.title,
    industry: c.subtitle || c.clientIndustry || "",
    location: c.clientLocation ?? "",
    year: c.projectYear ?? undefined,
    excerpt: c.excerpt ?? "",
    cover,
    gallery: imgs(c.gallery ?? [], c.title),
    testimonial: t
      ? {
          quote: t.quote,
          author: t.authorName,
          role: [t.authorTitle, t.authorCompany].filter(Boolean).join(", "),
        }
      : undefined,
  };
}

/** Client names for the logo row. */
export const toClients = (list: CrmCaseStudy[]): MarqueeItem[] =>
  [...new Set(list.map((c) => c.clientName || c.title))].map((label) => ({ label }));

/* ----- blogs ----- */

export function toInsightCard(b: CrmBlog): InsightCard | null {
  const image = toImg(b.coverImage, b.coverImageAlt || b.title);
  if (!image) return null;
  return {
    slug: b.slug,
    title: b.title,
    category: b.categories?.[0]?.name ?? "Insight",
    readTime: b.readingTime ? `${b.readingTime} min read` : undefined,
    image,
  };
}

export const toInsightCards = (list: CrmBlog[]) =>
  list.map(toInsightCard).filter((c): c is InsightCard => c !== null);

/* ----- services ----- */

const pad = (n: number) => String(n).padStart(2, "0");

/** Card shape for the services grid and the "more services" row. */
export function toService(s: CrmService, i: number): Service {
  const related = s.relatedCaseStudies ?? [];
  return {
    id: s.slug,
    number: pad(s.order ?? i + 1),
    title: s.title,
    summary: s.shortDescription ?? "",
    tagline: (s.deliverables ?? []).slice(0, 2).map((d) => d.text).join(", "),
    description: s.shortDescription ?? "",
    offerings: (s.features ?? []).map((f) => f.title),
    images: unique([
      ...imgs([s.heroImage], s.title),
      ...imgs(related.map((c) => c.coverImage), s.title),
    ]).slice(0, 4),
  };
}

/**
 * Everything the /services/[slug] template renders, built from one CRM
 * service. `fallbackGallery` fills the image rows when the service has no
 * linked case studies yet.
 */
export function toServiceDetail(s: CrmService, index: number, fallbackGallery: Img[] = []): ServiceDetail {
  const related = s.relatedCaseStudies ?? [];
  const overview = readBlocks(s.overview);
  const headings = overview.filter((b) => b.heading).map((b) => b.text);
  const paragraphs = overview.filter((b) => !b.heading).map((b) => b.text);
  const covers = imgs(related.map((c) => c.coverImage), s.title);
  const relatedGallery = unique([...covers, ...imgs(related.flatMap((c) => c.gallery ?? []), s.title)]);
  const hero = unique([...imgs([s.heroImage], s.title), ...covers]).slice(0, 4);

  const quote =
    related.find((c) => c.testimonial)?.testimonial ??
    (() => {
      const t = testimonials.find((x) => x.service === s.slug);
      return t ? { quote: t.quote, authorName: t.company, authorTitle: t.label, authorCompany: null } : null;
    })();

  // "Web Design & Development" -> "web design"; used in a few generated lines.
  const short = s.title.split(/ &|,/)[0].toLowerCase();

  return {
    id: s.slug,
    number: pad(s.order ?? index + 1),
    headline: (headings[0] ?? s.title).replace(/\.$/, ""),
    intro: s.shortDescription ?? "",
    heroImages: hero.length ? hero : fallbackGallery.slice(0, 1),
    overview: {
      eyebrow: `Why ${short} matters`,
      title: (headings[1] ?? s.title).replace(/\.$/, ""),
      body: paragraphs.length ? paragraphs : [s.shortDescription ?? ""],
    },
    features: (s.features ?? []).map((f) => ({ title: f.title, description: f.description ?? "" })),
    process: (s.process ?? []).map((p) => ({ step: p.step, title: p.title, description: p.description ?? "" })),
    quote: quote
      ? { text: quote.quote, name: quote.authorName, role: quote.authorTitle ?? quote.authorCompany ?? "" }
      : null,
    workTitle: s.title,
    workBody: `Selected ${short} projects, from the first workshop to launch.`,
    next: {
      title: "Let's work together",
      body: s.pricingNote ?? s.seo?.metaDescription ?? "Tell us about your next stage.",
      cta: { label: s.cta?.label ?? "Schedule a call", href: s.cta?.url ?? "/contact" },
    },
    gallery: relatedGallery.length >= 6 ? relatedGallery : unique([...relatedGallery, ...fallbackGallery]),
    faqs: (s.faqs ?? []).map((f) => ({ q: f.question, a: readBlocks(f.answer).map((b) => b.text) })),
  };
}

/** One FAQ group per service, for the FAQ page. */
export const toFaqGroups = (services: CrmService[]): FaqGroup[] =>
  services
    .filter((s) => s.faqs?.length)
    .map((s) => ({
      id: s.slug,
      title: s.title,
      items: (s.faqs ?? []).map((f) => ({ q: f.question, a: readBlocks(f.answer).map((b) => b.text) })),
    }));
