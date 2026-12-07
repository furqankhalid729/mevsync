import { revalidateTag } from "next/cache";
import { CRM_TAG } from "@/lib/crm/client";

/**
 * Strapi webhook target. In the CRM: Settings → Webhooks → URL
 * https://<site>/api/revalidate, header `Authorization: Bearer <CRM_REVALIDATE_SECRET>`,
 * events: entry publish / unpublish / update / delete. Clears every cached CRM read.
 */
export async function POST(request: Request) {
  const secret = process.env.CRM_REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }
  revalidateTag(CRM_TAG, "max");
  return Response.json({ ok: true, revalidated: CRM_TAG });
}
