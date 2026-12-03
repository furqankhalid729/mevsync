import Link from "next/link";
import { Marquee } from "@/components/motion/Marquee";
import type { MarqueeItem } from "@/types/content";

export function AwardsMarquee({ items }: { items: MarqueeItem[] }) {
  return (
    <section
      aria-label="Awards"
      data-header-theme="dark"
      className="border-y border-gray-800 bg-black py-8 text-white"
    >
      <Marquee duration={55} itemClassName="gap-16 pr-16">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href ?? "/awards"}
            className="whitespace-nowrap text-2xl font-medium uppercase tracking-tight text-gray-300 transition-colors duration-(--duration-fast) hover:text-accent focus-visible:text-accent md:text-4xl"
          >
            {item.label}
          </Link>
        ))}
      </Marquee>
    </section>
  );
}
