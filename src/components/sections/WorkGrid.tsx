import { WorkCard } from "@/components/cards/WorkCard";
import { CtaLink } from "@/components/motion/CtaLink";
import { SectionHeading } from "./SectionHeading";
import type { Link, WorkCard as WorkCardData } from "@/types/content";

interface WorkGridProps {
  title: string;
  subtitle?: string;
  cards: WorkCardData[];
  cta?: Link;
  /** Short paragraph under the heading. */
  intro?: string;
  /** 2 (home) or 4 (inner pages, smaller cards). */
  columns?: 2 | 4;
}

/**
 * Dark work grid at the page content width. Desktop: two equal columns; when
 * one card is hovered (or focused) the others blur and dim so it stands out.
 * Below md: a native scroll-snap carousel (no JS, cannot fight Lenis).
 */
export function WorkGrid({ title, subtitle, cards, cta, intro, columns = 2 }: WorkGridProps) {
  const four = columns === 4;
  return (
    <section
      aria-labelledby="work-heading"
      data-header-theme="dark"
      className="bg-black py-24 text-white md:py-32"
    >
      <div className="content-container">
        <div id="work-heading">
          <SectionHeading
            title={title}
            subtitle={subtitle}
            tone="dark"
            className="text-center font-medium tracking-[-0.04em]"
          />
          {intro ? (
            <p className="text-body-md mx-auto mt-8 max-w-[560px] text-center text-white">{intro}</p>
          ) : null}
        </div>
        <ul
          aria-label="Selected projects"
          className={`-mx-(--spacing-safe-area) mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-(--spacing-safe-area) pb-6 [scrollbar-width:none] md:mx-0 md:grid md:gap-x-7 ${four ? "md:mt-16 md:grid-cols-4 md:gap-y-12" : "md:mt-24 md:grid-cols-2 md:gap-y-16"} md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden md:[&:has(>li:hover)>li:not(:hover)]:opacity-70 md:[&:has(>li:hover)>li:not(:hover)]:blur-[2px] md:[&:has(>li:focus-within)>li:not(:focus-within)]:opacity-70 md:[&:has(>li:focus-within)>li:not(:focus-within)]:blur-[2px]`}
        >
          {cards.map((card) => (
            <li
              key={card.slug}
              className="w-[78vw] max-w-sm shrink-0 snap-start transition-[filter,opacity] duration-(--duration-card) ease-(--ease-default) motion-reduce:transition-none md:w-auto md:max-w-none"
            >
              <WorkCard card={card} size={four ? "sm" : "md"} />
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
