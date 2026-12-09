import type { Metadata } from "next";
import { buildHome } from "@/content/home";
import { SliceZone } from "@/components/sections/SliceZone";
import { getCaseStudies } from "@/lib/crm/queries";
import { toClients, toWorkCards } from "@/lib/crm/mappers";

export const metadata: Metadata = {
  title: { absolute: "MEVSYNC | Web Design and Software for the US, UAE, and UK" },
  description:
    "MEVSYNC builds websites, software, AI, brands, and stores for companies in the United States, the UAE, and the United Kingdom.",
};

export default async function Home() {
  const caseStudies = await getCaseStudies();
  const slices = buildHome({
    clients: toClients(caseStudies),
    work: toWorkCards(caseStudies, 6),
  });
  return <SliceZone slices={slices} />;
}
