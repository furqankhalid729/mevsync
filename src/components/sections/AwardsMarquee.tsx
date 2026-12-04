import Link from "next/link";
import type { ReactNode } from "react";
import { Marquee } from "@/components/motion/Marquee";
import type { MarqueeItem } from "@/types/content";

/*
 * Awards row on black, same layout as the client logos: a fixed label on the
 * left, award marks scrolling on the right with a small "(count)" under each.
 *
 * PLACEHOLDER: there are no real award logos yet, so each award gets a simple
 * monochrome mark + wordmark. Swap for real SVG logos (same slots) later.
 */

const marks: ReactNode[] = [
  // hexagon badge
  <svg key="m0" viewBox="0 0 40 40" className="size-10" aria-hidden><path d="M20 2 36 11v18L20 38 4 29V11z" fill="currentColor" /><text x="20" y="24" textAnchor="middle" fontSize="10" fontWeight="700" fill="#000">DA</text></svg>,
  // double chevron
  <svg key="m1" viewBox="0 0 40 40" className="size-8" aria-hidden><path d="M6 8l14 12L6 32M20 8l14 12-14 12" fill="none" stroke="currentColor" strokeWidth="3.5" /></svg>,
  // laurel ring
  <svg key="m2" viewBox="0 0 40 40" className="size-9" aria-hidden><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2.5" /><circle cx="20" cy="20" r="9" fill="currentColor" /></svg>,
  // diamond
  <svg key="m3" viewBox="0 0 40 40" className="size-8" aria-hidden><path d="M20 3 37 20 20 37 3 20z" fill="currentColor" /></svg>,
  // medal
  <svg key="m4" viewBox="0 0 40 40" className="size-9" aria-hidden><path d="M12 2h6l4 12h-6zM28 2h-6l-4 12h6z" fill="currentColor" /><circle cx="20" cy="26" r="11" fill="none" stroke="currentColor" strokeWidth="3" /></svg>,
  // star
  <svg key="m5" viewBox="0 0 40 40" className="size-8" aria-hidden><path d="M20 3l4.9 11.3L37 15.5l-9.2 8 2.8 12L20 29.3 9.4 35.5l2.8-12-9.2-8 12.1-1.2z" fill="currentColor" /></svg>,
];

const wordmark = [
  "font-bold uppercase tracking-[0.08em] text-[15px]",
  "font-black tracking-[-0.04em] text-[22px]",
  "font-light uppercase tracking-[0.18em] text-[14px]",
  "font-extrabold italic tracking-[-0.03em] text-[20px]",
  "font-semibold tracking-[-0.02em] text-[19px]",
  "font-bold uppercase tracking-[0.02em] text-[16px]",
];

export function AwardsMarquee({ title, items }: { title?: string; items: MarqueeItem[] }) {
  return (
    <section aria-label="Awards" data-header-theme="dark" className="relative z-1 bg-black py-12 text-white lg:py-16">
      <div className="content-container grid items-center gap-10 lg:grid-cols-[300px_1fr] lg:gap-10">
        {title ? (
          <p className="text-body-md max-w-[300px] text-white">
            <span className="text-accent-muted">/ </span>
            {title}
          </p>
        ) : null}
        <Marquee
          duration={40}
          fill={2}
          className="min-w-0 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]"
          itemClassName="gap-20 pr-20"
        >
          {items.map((item, i) => (
            <Link
              key={item.label}
              href={item.href ?? "/awards"}
              aria-label={item.value ? `${item.label}, ${item.value} awards` : item.label}
              className="group flex shrink-0 flex-col items-start gap-3 whitespace-nowrap"
            >
              <span className="flex h-12 items-center gap-2.5 text-white opacity-90 transition-opacity duration-(--duration-fast) group-hover:opacity-100">
                {marks[i % marks.length]}
                <span className={wordmark[i % wordmark.length]}>{item.label}</span>
              </span>
              {item.value ? (
                <span className="text-[14px] leading-none text-gray-500 transition-colors duration-(--duration-fast) group-hover:text-accent">
                  ({item.value})
                </span>
              ) : null}
            </Link>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
