import type { Metadata } from "next";
import { SITE_URL } from "./site";

/**
 * The shared social card, a static file in /public (public/og.png). It's a
 * plain image rather than a generated route so the standalone build has no
 * dependency on next/og, which the host's webpack build can't bundle.
 */
const OG_IMAGE = {
  url: `${SITE_URL}/og.png`,
  width: 1200,
  height: 630,
  alt: "MEVSYNC — websites, software, AI, brands and stores for the US, UAE and UK",
};

/*
 * Page metadata builder. Produces a consistent title, description, canonical
 * URL, Open Graph and Twitter card (with the shared share image) for a page.
 */
export function buildMetadata({
  title,
  description,
  path,
  absolute = false,
  type = "website",
}: {
  /** Page title. With `absolute`, used verbatim; otherwise " | MEVSYNC" is appended by the tab template. */
  title: string;
  description: string;
  /** Site-root-relative path, e.g. "/services" or "/". */
  path: string;
  /** True when `title` is already complete (home and detail pages). */
  absolute?: boolean;
  type?: "website" | "article";
}): Metadata {
  const ogTitle = absolute ? title : `${title} | MEVSYNC`;
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url,
      siteName: "MEVSYNC",
      title: ogTitle,
      description,
      locale: "en_US",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
