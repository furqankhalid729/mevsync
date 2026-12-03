import type { Metadata } from "next";
import { PageHero } from "@/components/pages/PageHero";
import { CtaLink } from "@/components/motion/CtaLink";
import { faqs } from "@/content/pages/faqs";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers to common questions about working with Mevsync.",
};

export default function FaqsPage() {
  return (
    <>
      <PageHero eyebrow="FAQs" title="Good questions" intro="Quick answers about how we work." />
      <section className="bg-white px-5 pb-32 md:px-8">
        <div className="max-w-4xl divide-y divide-gray-300 border-y border-gray-300">
          {faqs.map((f) => (
            <details key={f.q} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-medium md:text-2xl [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="text-3xl transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
              </summary>
              <p className="mt-4 max-w-2xl text-lg text-gray-700">{f.a}</p>
            </details>
          ))}
        </div>
        <CtaLink href="/contact" className="mt-12">Still curious? Ask us</CtaLink>
      </section>
    </>
  );
}
