/** Shapes returned by the Strapi CRM, limited to the fields the site reads. */

export interface CrmMedia {
  url: string;
  alternativeText: string | null;
  width: number | null;
  height: number | null;
}

/** Strapi rich text ("blocks"): the site only needs headings and paragraphs. */
export interface CrmBlock {
  type: string;
  level?: number;
  children?: { type: string; text?: string; children?: { text?: string }[] }[];
}

export interface CrmCategory {
  name: string;
  slug: string;
}

export interface CrmTestimonial {
  quote: string;
  authorName: string;
  authorTitle: string | null;
  authorCompany: string | null;
}

export interface CrmCaseStudy {
  documentId: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  clientName: string | null;
  clientIndustry: string | null;
  clientLocation: string | null;
  projectYear: number | null;
  featured: boolean | null;
  coverImage: CrmMedia | null;
  gallery: CrmMedia[] | null;
  categories: CrmCategory[] | null;
  testimonial: CrmTestimonial | null;
}

export interface CrmService {
  documentId: string;
  title: string;
  slug: string;
  order: number | null;
  shortDescription: string | null;
  overview: CrmBlock[] | null;
  heroImage: CrmMedia | null;
  features: { title: string; description: string | null }[] | null;
  process: { step: number; title: string; description: string | null }[] | null;
  deliverables: { text: string }[] | null;
  faqs: { question: string; answer: CrmBlock[] }[] | null;
  cta: { label: string; url: string } | null;
  pricingNote: string | null;
  relatedCaseStudies: CrmCaseStudy[] | null;
  seo: { metaTitle: string; metaDescription: string } | null;
}

export interface CrmBlog {
  documentId: string;
  title: string;
  slug: string;
  excerpt: string | null;
  readingTime: number | null;
  publishedDate: string | null;
  coverImage: CrmMedia | null;
  coverImageAlt: string | null;
  categories: CrmCategory[] | null;
}
