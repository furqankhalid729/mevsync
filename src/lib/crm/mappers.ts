import type { Img, InsightCard, MarqueeItem, WorkCard } from "@/types/content";
import type { Service } from "@/content/pages/services";
import type { ServiceDetail } from "@/content/pages/serviceDetails";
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

/** Everything the /services/[slug] template renders, built from one CRM service. */
export function toServiceDetail(s: CrmService): ServiceDetail {
  const related = s.relatedCaseStudies ?? [];
  const overview = readBlocks(s.overview);
  const headings = overview.filter((b) => b.heading).map((b) => b.text);
  const paragraphs = overview.filter((b) => !b.heading).map((b) => b.text);
  const covers = imgs(related.map((c) => c.coverImage), s.title);
  const gallery = unique([...covers, ...imgs(related.flatMap((c) => c.gallery ?? []), s.title)]);
  const hero = unique([...imgs([s.heroImage], s.title), ...covers]);

  const quote =
    related.find((c) => c.testimonial)?.testimonial ??
    (() => {
      const t = testimonials.find((x) => x.service === s.slug);
      return t ? { quote: t.quote, authorName: t.company, authorTitle: t.label, authorCompany: null } : null;
    })();

  const steps = s.process ?? [];
  return {
    id: s.slug,
    headline: (headings[0] ?? s.title).replace(/\.$/, ""),
    kicker: s.title,
    heroImages: hero.length ? hero : gallery.slice(0, 1),
    approach: {
      eyebrow: `Why ${s.title.split(/ &|,/)[0].toLowerCase()} matters`,
      title: (headings[1] ?? s.title).replace(/\.$/, ""),
      body: paragraphs.join(" ") || (s.shortDescription ?? ""),
    },
    chapters: [
      {
        eyebrow: "What we deliver",
        title: "Services",
        body: s.shortDescription ?? "",
        image: hero[0] ?? gallery[0],
        capabilities: (s.features ?? []).map((f) => f.title),
      },
      ...(steps.length
        ? [
            {
              eyebrow: "How we work",
              title: "Our process",
              body: `Every ${s.title.split(/ &|,/)[0].toLowerCase()} project runs in ${steps.length} steps, with one team from the first workshop to handover.`,
              image: gallery[1] ?? hero[0] ?? gallery[0],
              capabilities: steps.map((p) => `${pad(p.step)} ${p.title}`),
            },
          ]
        : []),
    ].filter((c) => c.image),
    summary: {
      eyebrow: "Next step",
      title: "Let's work together",
      body: s.pricingNote ?? s.seo?.metaDescription ?? "",
    },
    quote: quote
      ? { text: quote.quote, name: quote.authorName, role: quote.authorTitle ?? quote.authorCompany ?? "" }
      : null,
    closing: s.seo?.metaDescription ?? s.shortDescription ?? "",
    workCta: "See the work",
    workTitle: s.title,
    workBody: `Selected ${s.title.toLowerCase()} projects from MEVSYNC.`,
    next: {
      title: "The right partner at the right moment changes everything",
      body: s.pricingNote ?? "Tell us about your next stage.",
      cta: s.cta?.label ?? "Schedule a call",
    },
    gallery,
    faqs: (s.faqs ?? []).map((f) => ({ q: f.question, a: readBlocks(f.answer).map((b) => b.text) })),
  };
}
