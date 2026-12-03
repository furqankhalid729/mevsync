import type { Metadata } from "next";
import { PageHero } from "@/components/pages/PageHero";
import { WorkIndex } from "@/components/pages/WorkIndex";

export const metadata: Metadata = {
  title: "Work",
  description: "Selected Mevsync case studies across brand, digital and product.",
};

export default function WorkPage() {
  return (
    <>
      <PageHero
        tone="dark"
        eyebrow="Work"
        title="What we build"
        intro="Selected projects for ambitious teams. All names and numbers are placeholders."
      />
      <section className="bg-black px-5 pb-32 text-white md:px-8" data-header-theme="dark">
        <WorkIndex />
      </section>
    </>
  );
}
