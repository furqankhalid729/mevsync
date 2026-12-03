import type { Metadata } from "next";
import { PageHero } from "@/components/pages/PageHero";
import { CtaLink } from "@/components/motion/CtaLink";
import { careers } from "@/content/pages/faqs";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open roles at Mevsync (placeholder listings).",
};

export default function CareersPage() {
  return (
    <>
      <PageHero eyebrow="Careers" title="Join the studio" intro="We hire slowly and look after people well. Open roles are placeholders." />
      <section className="bg-white px-5 pb-32 md:px-8">
        <ul className="divide-y divide-gray-300 border-y border-gray-300">
          {careers.map((c) => (
            <li key={c.title} className="grid gap-2 py-6 md:grid-cols-[2fr_1fr_1fr] md:items-baseline">
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{c.title}</h2>
              <p className="text-gray-700">{c.location}</p>
              <p className="text-sm uppercase text-gray-600 md:text-right">{c.type}</p>
            </li>
          ))}
        </ul>
        <CtaLink href="/contact" className="mt-12">Get in touch</CtaLink>
      </section>
    </>
  );
}
