/*
 * Fetches a single case study's page-builder `body` (the Strapi dynamic zone)
 * with a deep populate, plus the legacy challenge/solution/results HTML used
 * as a fallback while content is migrated to `body` (doc §2.1, §3).
 *
 * Kept separate from the list query in queries.ts: the body populate is heavy
 * and only the detail page needs it. Uses `qs` because the dynamic-zone `on`
 * populate is too nested to express cleanly with URLSearchParams.
 */
import qs from "qs";
import { cacheLife, cacheTag } from "next/cache";
import { CRM_TAG, CRM_URL } from "./client";
import type { Block } from "@/components/case-study/types";

export interface CaseStudyBody {
  body: Block[];
  /** Legacy CKEditor fields, rendered only when `body` is empty. */
  challenge: string | null;
  solution: string | null;
  results: string | null;
}

const EMPTY: CaseStudyBody = { body: [], challenge: null, solution: null, results: null };

// Dynamic-zone populate: every known block type with its nested relations.
// Unknown/new types are returned by Strapi too and skipped by BlockRenderer.
const bodyPopulate = {
  on: {
    "blocks.section-heading": { populate: "*" },
    "blocks.text": { populate: "*" },
    "blocks.bullet-list": { populate: { items: true } },
    "blocks.details-list": { populate: { rows: true } },
    "blocks.image-grid": {
      populate: { columns: { populate: { images: { populate: { file: true } } } } },
    },
    "blocks.quote": { populate: { authorImage: true } },
    "blocks.stats-row": { populate: { stats: true } },
    "blocks.video-embed": { populate: { poster: true } },
    "blocks.cta-banner": { populate: { cta: true } },
    "blocks.divider": { populate: "*" },
  },
};

interface Raw {
  body?: Block[] | null;
  challenge?: string | null;
  solution?: string | null;
  results?: string | null;
}

export async function getCaseStudyBody(slug: string): Promise<CaseStudyBody> {
  "use cache";
  cacheLife("hours");
  cacheTag(CRM_TAG, `${CRM_TAG}:case-study:${slug}`);

  if (!CRM_URL) return EMPTY;

  const query = qs.stringify(
    {
      filters: { slug: { $eq: slug } },
      fields: ["slug", "challenge", "solution", "results"],
      populate: { body: bodyPopulate },
      pagination: { pageSize: 1 },
    },
    { encodeValuesOnly: true },
  );

  try {
    const res = await fetch(`${CRM_URL}/api/case-studies?${query}`, {
      headers: process.env.STRAPI_API_TOKEN
        ? { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` }
        : {},
    });
    const json = (await res.json()) as { data?: Raw[] | null };
    if (!res.ok || !json.data?.length) {
      if (!res.ok) console.error(`[crm] case-study body ${slug}: ${res.status}`);
      return EMPTY;
    }
    const entry = json.data[0];
    return {
      body: entry.body ?? [],
      challenge: entry.challenge ?? null,
      solution: entry.solution ?? null,
      results: entry.results ?? null,
    };
  } catch (err) {
    console.error(`[crm] case-study body ${slug}:`, err);
    return EMPTY;
  }
}
