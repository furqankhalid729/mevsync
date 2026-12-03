import { InsightCard } from "@/components/cards/InsightCard";
import { CtaLink } from "@/components/motion/CtaLink";
import { SectionHeading } from "./SectionHeading";
import type { InsightCard as InsightCardData, Link } from "@/types/content";

interface InsightsGridProps {
  title: string;
  subtitle?: string;
  cards: InsightCardData[];
  cta: Link;
}

export function InsightsGrid({ title, subtitle, cards, cta }: InsightsGridProps) {
  return (
    <section
      aria-labelledby="insights-heading"
      data-header-theme="dark"
      className="bg-black px-5 py-24 text-white md:px-8 md:py-32"
    >
      <div className="mx-auto max-w-[1600px]">
        <div id="insights-heading">
          <SectionHeading title={title} subtitle={subtitle} tone="dark" />
        </div>
        <ul className="mt-12 grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2 md:mt-20 md:gap-x-7 lg:grid-cols-4">
          {cards.map((card) => (
            <li key={card.slug}>
              <InsightCard card={card} />
            </li>
          ))}
        </ul>
        <div className="mt-14 md:mt-20">
          <CtaLink href={cta.href} className="text-white">
            {cta.label}
          </CtaLink>
        </div>
      </div>
    </section>
  );
}
