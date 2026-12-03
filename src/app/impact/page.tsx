import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/pages/PageHero";
import { StatsGrid } from "@/components/pages/StatsGrid";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import { impactStats } from "@/content/pages/faqs";
import { caseStudies } from "@/content/pages/work";

export const metadata: Metadata = {
  title: "Impact",
  description: "The outcomes Mevsync delivers: speed, retention, growth. Placeholder numbers.",
};

const stories = caseStudies.slice(0, 4);

export default function ImpactPage() {
  return (
    <>
      <PageHero
        eyebrow="Impact"
        title="Outcomes, not outputs"
        intro="Design only matters when something changes. These are the numbers we hold ourselves to (placeholder data)."
      />
      <section className="bg-white px-5 pb-24 md:px-8 md:pb-36" aria-label="Key numbers">
        <StatsGrid stats={impactStats} size="lg" />
      </section>

      <section className="bg-black px-5 py-24 text-white md:px-8 md:py-36" data-header-theme="dark">
        <RevealText as="h2" className="text-[clamp(2.5rem,7vw,6.5rem)] font-semibold leading-[0.95] tracking-tighter">
          Stories behind the numbers<span className="text-accent">.</span>
        </RevealText>
        <ul className="mt-16 divide-y divide-gray-800 border-y border-gray-800">
          {stories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/work/${c.slug}`}
                data-cursor="view"
                className="group grid items-baseline gap-4 py-8 md:grid-cols-[2fr_3fr_1fr] md:py-10"
              >
                <span className="text-3xl font-semibold tracking-tight md:text-5xl">{c.client}</span>
                <span className="text-gray-400">
                  <span className="text-white">
                    {c.stats[0].prefix}
                    {c.stats[0].value}
                    {c.stats[0].suffix}
                  </span>{" "}
                  {c.stats[0].label.toLowerCase()}. {c.oneLiner}
                </span>
                <span className="text-sm uppercase md:text-right">
                  Read case <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transition-none">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <CtaLink href="/work" className="mt-12">View all work</CtaLink>
      </section>
    </>
  );
}
