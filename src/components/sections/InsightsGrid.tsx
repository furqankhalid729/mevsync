import { InsightCard } from "@/components/cards/InsightCard";
import { CtaLink } from "@/components/motion/CtaLink";
import { SectionHeading } from "./SectionHeading";
import type { InsightCard as InsightCardData, Link } from "@/types/content";

interface InsightsGridProps {
  title: string;
  subtitle?: string;
  cards: InsightCardData[];
  cta?: Link;
}

/**
 * Dark insights row at the page content width. Desktop: four equal portrait
 * cards; hovering (or focusing) one gives the others a light blur and dim.
 * Below md: a native scroll-snap carousel.
 */
export function InsightsGrid({ title, subtitle, cards, cta }: InsightsGridProps) {
  return (
    <section
      aria-labelledby="insights-heading"
      data-header-theme="dark"
      className="bg-black py-24 text-white md:py-32"
    >
      <div className="content-container">
        <div id="insights-heading">
          <SectionHeading
            title={title}
            subtitle={subtitle}
            tone="dark"
            className="text-center font-medium tracking-[-0.04em]"
          />
        </div>
        <ul
          aria-label="Latest insights"
          className="-mx-(--spacing-safe-area) mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-(--spacing-safe-area) pb-6 [scrollbar-width:none] md:mx-0 md:mt-24 md:grid md:grid-cols-4 md:gap-7 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden md:[&:has(>li:hover)>li:not(:hover)]:opacity-70 md:[&:has(>li:hover)>li:not(:hover)]:blur-[2px] md:[&:has(>li:focus-within)>li:not(:focus-within)]:opacity-70 md:[&:has(>li:focus-within)>li:not(:focus-within)]:blur-[2px]"
        >
          {cards.map((card) => (
            <li
              key={card.slug}
              className="w-[70vw] max-w-xs shrink-0 snap-start transition-[filter,opacity] duration-(--duration-card) ease-(--ease-default) motion-reduce:transition-none md:w-auto md:max-w-none"
            >
              <InsightCard card={card} />
            </li>
          ))}
        </ul>
        {cta ? (
          <div className="mt-12 md:mt-24 md:flex md:justify-center">
            <CtaLink href={cta.href} size="lg" className="text-white">
              {cta.label}
            </CtaLink>
          </div>
        ) : null}
      </div>
    </section>
  );
}
