import { cacheLife, cacheTag } from "next/cache";
import { CRM_TAG, crmList } from "./client";
import type { CrmBlog, CrmCaseStudy, CrmService } from "./types";

/*
 * Cached CRM reads. Entries refresh hourly, or at once when the CRM's webhook
 * calls /api/revalidate (which clears the "crm" tag).
 */

const caseStudyPopulate = {
  "populate[coverImage]": true,
  "populate[gallery]": true,
  "populate[categories][fields][0]": "name",
  "populate[categories][fields][1]": "slug",
  "populate[testimonial]": true,
};

export async function getServices(): Promise<CrmService[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CRM_TAG, `${CRM_TAG}:services`);
  return crmList<CrmService>("services", {
    sort: "order:asc",
    "pagination[pageSize]": 50,
    "populate[heroImage]": true,
    "populate[features]": true,
    "populate[process]": true,
    "populate[deliverables]": true,
    "populate[faqs]": true,
    "populate[cta]": true,
    "populate[seo]": true,
    "populate[relatedCaseStudies][populate][coverImage]": true,
    "populate[relatedCaseStudies][populate][gallery]": true,
    "populate[relatedCaseStudies][populate][categories]": true,
    "populate[relatedCaseStudies][populate][testimonial]": true,
  });
}

export async function getService(slug: string): Promise<CrmService | undefined> {
  return (await getServices()).find((s) => s.slug === slug);
}

export async function getCaseStudies(): Promise<CrmCaseStudy[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CRM_TAG, `${CRM_TAG}:case-studies`);
  return crmList<CrmCaseStudy>("case-studies", {
    sort: "createdAt:asc",
    "pagination[pageSize]": 100,
    ...caseStudyPopulate,
  });
}

export async function getBlogs(limit = 12): Promise<CrmBlog[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CRM_TAG, `${CRM_TAG}:blogs`);
  return crmList<CrmBlog>("blogs", {
    sort: "publishedDate:desc",
    "pagination[pageSize]": limit,
    "fields[0]": "title",
    "fields[1]": "slug",
    "fields[2]": "excerpt",
    "fields[3]": "readingTime",
    "fields[4]": "publishedDate",
    "fields[5]": "coverImageAlt",
    "populate[coverImage]": true,
    "populate[categories][fields][0]": "name",
    "populate[categories][fields][1]": "slug",
  });
}
