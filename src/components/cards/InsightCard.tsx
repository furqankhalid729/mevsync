import Link from "next/link";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import type { InsightCard as InsightCardData } from "@/types/content";

export function InsightCard({ card }: { card: InsightCardData }) {
  return (
    <Link
      href={`/insights/${card.slug}`}
      data-cursor="Read"
      className="group flex flex-col gap-4 text-white"
    >
      <div className="overflow-hidden rounded-xl bg-gray-900">
        <div className="transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          <ParallaxImage
            src={card.image.src}
            alt={card.image.alt}
            sizes="(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 92vw"
            className="aspect-[4/5]"
          />
        </div>
      </div>
      <div className="flex items-center justify-between text-xs uppercase text-gray-400">
        <span>{card.category}</span>
        {card.readTime ? <span>{card.readTime}</span> : null}
      </div>
      <h3 className="text-xl font-medium leading-tight tracking-tight">{card.title}</h3>
    </Link>
  );
}
