import Link from "next/link";
import { Marquee } from "@/components/motion/Marquee";
import type { MarqueeItem } from "@/types/content";

const itemClass =
  "text-2xl font-semibold uppercase tracking-tight text-gray-600 transition-colors duration-(--duration-fast) hover:text-black focus-visible:text-black";

export function LogoMarquee({ items }: { items: MarqueeItem[] }) {
  return (
    <section aria-label="Clients we have worked with" className="border-y border-gray-200 py-4">
      <Marquee duration={45} itemClassName="gap-14 pr-14">
        {items.map((item) =>
          item.href ? (
            <Link key={item.label} href={item.href} className={itemClass}>
              {item.label}
            </Link>
          ) : (
            <span key={item.label} className={itemClass}>
              {item.label}
            </span>
          ),
        )}
      </Marquee>
    </section>
  );
}
