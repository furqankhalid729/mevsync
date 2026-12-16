/*
 * Media helpers for Strapi-authored case-study content.
 * Kept inside this isolated module so the CRM renderer is self-contained;
 * the base CRM URL is the single shared value, read from the same env var
 * the rest of the CRM client uses.
 */
import type { StrapiMedia } from "./types";

const RAW = process.env.NEXT_PUBLIC_STRAPI_URL ?? "";
const CRM_ORIGIN = RAW.replace(/\/+$/, "");

/** Resolve a Strapi media URL. Absolute URLs (CKEditor output) pass through. */
export function strapiMediaUrl(url: string | null | undefined): string {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${CRM_ORIGIN}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function isVideo(m: StrapiMedia | null | undefined): boolean {
  return !!m && m.mime?.startsWith("video/");
}

/** A sensible src/width/height/alt bundle for a Strapi image, or null. */
export function imageProps(m: StrapiMedia | null | undefined): {
  src: string;
  width: number;
  height: number;
  alt: string;
} | null {
  if (!m?.url) return null;
  return {
    src: strapiMediaUrl(m.url),
    width: m.width ?? 1600,
    height: m.height ?? 900,
    alt: m.alternativeText ?? "",
  };
}
