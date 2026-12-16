/*
 * Types for the Strapi case-study page builder (`body`) and CKEditor content.
 * This module renders CRM-authored content and is deliberately separate from
 * the hand-built marketing components in components/sections and pages.
 * Shapes follow docs/nextjs-case-study-rendering.md §6.
 */

export interface StrapiMedia {
  id: number;
  url: string;
  alternativeText: string | null;
  width: number | null;
  height: number | null;
  mime: string;
  formats?: Record<"thumbnail" | "small" | "medium" | "large", { url: string; width: number; height: number }> | null;
}

type Base<T extends string> = { __component: T; id: number };

export type SectionHeadingBlock = Base<"blocks.section-heading"> & {
  eyebrow: string | null;
  heading: string;
  intro: string | null;
};

export type TextBlock = Base<"blocks.text"> & { body: string };

export type BulletListBlock = Base<"blocks.bullet-list"> & {
  eyebrow: string | null;
  heading: string | null;
  intro: string | null;
  style: "bullets" | "numbers" | "checks" | null;
  items: { id: number; title: string; description: string | null }[];
};

export type DetailsListBlock = Base<"blocks.details-list"> & {
  eyebrow: string | null;
  heading: string | null;
  intro: string | null;
  rows: { id: number; label: string; value: string; url: string | null; openInNewTab: boolean | null }[];
};

export type GridImage = {
  id: number;
  file: StrapiMedia | null;
  aspectRatio: "original" | "square" | "portrait" | "landscape" | "wide" | "fill";
  alt: string | null;
  caption: string | null;
};

export type ImageGridBlock = Base<"blocks.image-grid"> & {
  columns: { id: number; width: "equal" | "one-third" | "half" | "two-thirds"; images: GridImage[] }[];
};

export type QuoteBlock = Base<"blocks.quote"> & {
  quote: string;
  authorName: string | null;
  authorRole: string | null;
  authorCompany: string | null;
  authorImage: StrapiMedia | null;
};

export type StatsRowBlock = Base<"blocks.stats-row"> & {
  heading: string | null;
  stats: { id: number; value: string; suffix: string | null; label: string; description: string | null }[];
};

export type VideoEmbedBlock = Base<"blocks.video-embed"> & {
  url: string;
  caption: string | null;
  poster: StrapiMedia | null;
};

export type CtaBannerBlock = Base<"blocks.cta-banner"> & {
  heading: string;
  subheading: string | null;
  cta: { id: number; label: string; url: string; style: "primary" | "secondary" | "ghost" | null } | null;
};

export type DividerBlock = Base<"blocks.divider"> & { style: "line" | "space" | null };

export type Block =
  | SectionHeadingBlock
  | TextBlock
  | BulletListBlock
  | DetailsListBlock
  | ImageGridBlock
  | QuoteBlock
  | StatsRowBlock
  | VideoEmbedBlock
  | CtaBannerBlock
  | DividerBlock;
