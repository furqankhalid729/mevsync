import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/*
 * robots.txt. Crawlers may read everything except the internal API routes;
 * the sitemap and canonical host point them at the rest.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
