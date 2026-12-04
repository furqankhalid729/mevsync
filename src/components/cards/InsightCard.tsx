import Link from "next/link";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import type { InsightCard as InsightCardData } from "@/types/content";

/**
 * Portrait insight card: category chip inside the media, title below that
 * gains an accent slash on hover.
 */
export function InsightCard({ card }: { card: InsightCardData }) {
  return (
    <Link
      href={`/insights/${card.slug}`}
      data-cursor="Read"
      className="group flex flex-col gap-6 text-white"
    >
      <div className="relative overflow-hidden rounded-md bg-gray-900">
        <div className="transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          <ParallaxImage
            src={card.image.src}
            alt={card.image.alt}
            sizes="(min-width: 768px) 320px, 70vw"
            className="aspect-[2/3]"
          />
        </div>
        <span className="absolute right-5 bottom-5 rounded-sm bg-white/15 px-2.5 py-1.5 text-[14px] font-bold uppercase leading-none tracking-[-0.01em] text-white/80 backdrop-blur-sm">
          {card.category}
        </span>
      </div>
      <h3 className="text-body-md font-medium text-white">
        <span
          aria-hidden="true"
          className="mr-0 inline-block w-0 overflow-hidden align-bottom text-accent transition-[width,margin] duration-(--duration-arrow) ease-(--ease-default) group-hover:mr-1.5 group-hover:w-[0.4em] group-focus-visible:mr-1.5 group-focus-visible:w-[0.4em]"
        >
          /
        </span>
        {card.title}
      </h3>
    </Link>
  );
}
