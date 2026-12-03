import type { Metadata } from "next";
import { PageHero } from "@/components/pages/PageHero";
import { InsightsIndex } from "@/components/pages/InsightsIndex";

export const metadata: Metadata = {
  title: "Insights",
  description: "Ideas, stories and perspectives from the Mevsync studio.",
};

export default function InsightsPage() {
  return (
    <>
      <PageHero eyebrow="Insights" title="Ideas worth sharing" intro="Stories, perspectives and practical notes from our work." />
      <section className="bg-white px-5 pb-32 md:px-8">
        <InsightsIndex />
      </section>
    </>
  );
}
