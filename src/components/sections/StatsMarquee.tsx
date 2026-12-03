import { Marquee } from "@/components/motion/Marquee";
import type { MarqueeItem } from "@/types/content";

export function StatsMarquee({ items }: { items: MarqueeItem[] }) {
  return (
    <section aria-label="Studio stats" className="border-y border-gray-200 py-5">
      <Marquee duration={50} showPauseButton itemClassName="gap-10 pr-10">
        {items.map((item) => (
          <span key={item.label} className="flex items-center gap-10 text-xl font-medium uppercase md:text-3xl">
            {item.label}
            <span aria-hidden="true" className="text-accent-dark">
              ●
            </span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}
