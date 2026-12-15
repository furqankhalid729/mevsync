import type { Metadata } from "next";
import { buildHome } from "@/content/home";
import { SliceZone } from "@/components/sections/SliceZone";
import { getCaseStudies } from "@/lib/crm/queries";
import { toWorkCards } from "@/lib/crm/mappers";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "MEVSYNC | Web Design and Software for the US, UAE, and UK",
  description:
    "MEVSYNC builds websites, software, AI, brands, and stores for companies in the United States, the UAE, and the United Kingdom.",
  path: "/",
  absolute: true,
});

export default async function Home() {
  const caseStudies = await getCaseStudies();
  const slices = buildHome({
    work: toWorkCards(caseStudies, 6),
  });
  return <SliceZone slices={slices} />;
}
