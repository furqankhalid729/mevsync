import type { MetadataRoute } from "next";
import { getCaseStudies, getServices } from "@/lib/crm/queries";
import { SITE_URL } from "@/lib/site";

/*
 * Sitemap at /sitemap.xml. Lists the fixed pages plus one URL per service and
 * case study drawn from the CRM — the same sources the dynamic routes build
 * from. It's a cached route (the CRM reads use "use cache"), so it refreshes
 * with the content rather than on every request.
 */

// The seven services, used when the CRM can't be reached at build time. Mirrors
// the fallback in app/services/[slug]/page.tsx so the sitemap is never empty.
const FALLBACK_SERVICE_SLUGS = [
  "website-design",
  "software-app-development",
  "ai-automation",
  "branding",
  "digital-marketing",
  "cloud-security",
  "ecommerce",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/impact`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/faqs`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  const [services, caseStudies] = await Promise.all([getServices(), getCaseStudies()]);

  const serviceSlugs = services.length > 0 ? services.map((s) => s.slug) : FALLBACK_SERVICE_SLUGS;
  const serviceEntries: MetadataRoute.Sitemap = serviceSlugs.map((slug) => ({
    url: `${SITE_URL}/services/${slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const caseStudyEntries: MetadataRoute.Sitemap = caseStudies.map((study) => ({
    url: `${SITE_URL}/impact/${study.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...serviceEntries, ...caseStudyEntries];
}
