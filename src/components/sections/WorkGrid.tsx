import { WorkCard } from "@/components/cards/WorkCard";
import { CtaLink } from "@/components/motion/CtaLink";
import { SectionHeading } from "./SectionHeading";
import type { Link, WorkCard as WorkCardData } from "@/types/content";

interface WorkGridProps {
  title: string;
  subtitle?: string;
  cards: WorkCardData[];
  cta: Link;
}

/**
 * Dark work grid. Desktop: two large staggered columns. Below md: a native
 * scroll-snap carousel (no JS, momentum scrolling, keyboard and screen reader friendly,
 * and it cannot fight Lenis the way a custom Draggable would).
 */
export function WorkGrid({ title, subtitle, cards, cta }: WorkGridProps) {
  return (
    <section
      aria-labelledby="work-heading"
      data-header-theme="dark"
      className="bg-black px-5 py-24 text-white md:px-8 md:py-32"
    >
      <div className="mx-auto max-w-[1600px]">
        <div id="work-heading">
          <SectionHeading title={title} subtitle={subtitle} tone="dark" />
        </div>
        <ul
          aria-label="Selected projects"
          className="-mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 [scrollbar-width:none] md:mx-0 md:mt-20 md:grid md:grid-cols-2 md:gap-x-7 md:gap-y-20 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card) => (
            <li
              key={card.slug}
              className="w-[78vw] max-w-sm shrink-0 snap-start md:w-auto md:max-w-none md:nth-[even]:mt-32"
            >
              <WorkCard card={card} />
            </li>
          ))}
        </ul>
        <div className="mt-12 md:mt-24 md:flex md:justify-center">
          <CtaLink href={cta.href} className="text-white">
            {cta.label}
          </CtaLink>
        </div>
      </div>
    </section>
  );
}
