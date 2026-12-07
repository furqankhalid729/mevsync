/**
 * Read-only access to the Strapi CRM (crm.mevsync.com). Server-side only:
 * STRAPI_API_TOKEN has no NEXT_PUBLIC_ prefix, so it never reaches the browser.
 */

export const CRM_URL = (process.env.NEXT_PUBLIC_STRAPI_URL ?? "").replace(/\/$/, "");

/** Cache tag on every CRM read; the revalidate webhook clears it. */
export const CRM_TAG = "crm";

type Query = Record<string, string | number | boolean>;

interface ListResponse<T> {
  data: T[] | null;
  error?: { status: number; message: string };
}

/**
 * GET a collection. Returns [] when the CRM is unreachable or answers with an
 * error, so a CRM outage hides a section instead of failing the page.
 */
export async function crmList<T>(collection: string, query: Query = {}): Promise<T[]> {
  if (!CRM_URL) {
    console.warn(`[crm] ${collection}: NEXT_PUBLIC_STRAPI_URL is not set, so no CRM content is loaded.`);
    return [];
  }
  const qs = new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)]));
  const url = `${CRM_URL}/api/${collection}?${qs}`;
  try {
    const res = await fetch(url, {
      headers: process.env.STRAPI_API_TOKEN ? { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` } : {},
    });
    const json = (await res.json()) as ListResponse<T>;
    if (!res.ok || !json.data) {
      console.error(`[crm] ${collection}: ${res.status} ${json.error?.message ?? ""}`);
      return [];
    }
    return json.data;
  } catch (err) {
    console.error(`[crm] ${collection}:`, err);
    return [];
  }
}

/** Strapi returns upload URLs relative to the CRM host. */
export const mediaUrl = (url: string) => (url.startsWith("http") ? url : `${CRM_URL}${url}`);
