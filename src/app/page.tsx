import type { Metadata } from "next";
import { buildHome } from "@/content/home";
import { SliceZone } from "@/components/sections/SliceZone";
import { getBlogs, getCaseStudies } from "@/lib/crm/queries";
import { toClients, toInsightCards, toWorkCards } from "@/lib/crm/mappers";

export const metadata: Metadata = {
  title: { absolute: "MEVSYNC | Web Design and Software for the US, UAE, and UK" },
  description:
    "MEVSYNC builds websites, software, AI, brands, and stores for companies in the United States, the UAE, and the United Kingdom.",
};

export default async function Home() {
  const [caseStudies, blogs] = await Promise.all([getCaseStudies(), getBlogs(4)]);
  const slices = buildHome({
    clients: toClients(caseStudies),
    work: toWorkCards(caseStudies, 6),
    insights: toInsightCards(blogs),
  });
  return <SliceZone slices={slices} />;
}
