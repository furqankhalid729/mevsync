import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Marquee } from "@/components/motion/Marquee";
import type { MarqueeItem } from "@/types/content";

/*
 * Client logos: a short label stays fixed on the left while the logos scroll
 * past in an endless marquee on the right (edges fade out; hover pauses).
 *
 * PLACEHOLDER: there are no real client logos yet, so each client gets a
 * simple glyph + wordmark. Swap these for real SVG logos (same slots) later.
 */

export const glyphs: ReactNode[] = [
  // ring
  <svg key="g0" viewBox="0 0 24 24" className="size-5" aria-hidden><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="3" /></svg>,
  // triangle
  <svg key="g1" viewBox="0 0 24 24" className="size-5" aria-hidden><path d="M12 3 22 21H2z" fill="currentColor" /></svg>,
  // stacked squares
  <svg key="g2" viewBox="0 0 24 24" className="size-5" aria-hidden><path d="M3 3h11v11H3z" fill="currentColor" /><path d="M10 10h11v11H10z" fill="none" stroke="currentColor" strokeWidth="2.5" /></svg>,
  // spark
  <svg key="g3" viewBox="0 0 24 24" className="size-5" aria-hidden><path d="M12 1v22M1 12h22M4.2 4.2l15.6 15.6M19.8 4.2 4.2 19.8" stroke="currentColor" strokeWidth="1.6" /></svg>,
  // half disc
  <svg key="g4" viewBox="0 0 24 24" className="size-5" aria-hidden><path d="M2 14a10 10 0 0 1 20 0z" fill="currentColor" /><path d="M2 18h20" stroke="currentColor" strokeWidth="2.5" /></svg>,
  // diamond
  <svg key="g5" viewBox="0 0 24 24" className="size-5" aria-hidden><path d="M12 1 23 12 12 23 1 12z" fill="none" stroke="currentColor" strokeWidth="3" /></svg>,
];

// Vary the wordmark treatment so the row reads as different brands.
export const wordmark = [
  "font-bold tracking-[-0.03em]",
  "font-black uppercase tracking-[0.06em] text-[15px]",
  "font-medium lowercase tracking-[-0.02em]",
  "font-bold uppercase tracking-[-0.01em]",
  "font-semibold uppercase tracking-[0.12em] text-[11px]",
  "font-extrabold italic tracking-[-0.04em]",
];

function Logo({ item, i, dark }: { item: MarqueeItem; i: number; dark?: boolean }) {
  const inner = item.logo ? (
    <span className="flex h-10 w-[160px] items-center justify-center">
      <Image
        src={item.logo.src}
        alt={item.label}
        width={item.logo.width}
        height={item.logo.height}
        className={`h-auto w-auto max-h-full max-w-full object-contain ${dark ? "invert" : ""}`}
      />
    </span>
  ) : (
    <span className={`flex items-center gap-2 text-[17px] leading-none whitespace-nowrap ${dark ? "text-white" : "text-black"}`}>
      {glyphs[i % glyphs.length]}
      <span className={wordmark[i % wordmark.length]}>{item.label}</span>
    </span>
  );
  const cls =
    "flex items-center justify-center opacity-90 transition-opacity duration-(--duration-fast) hover:opacity-100 focus-visible:opacity-100";
  return item.href ? (
    <Link href={item.href} className={cls} aria-label={item.label}>
      {inner}
    </Link>
  ) : (
    <span className={cls}>{inner}</span>
  );
}

export function LogoMarquee({
  title,
  items,
  tone = "light",
}: {
  title?: string;
  items: MarqueeItem[];
  /** "dark": white logos and label, for black pages. */
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <section aria-label="Clients we have worked with" className="relative z-1 pt-6 pb-6">
      <div className="content-container grid items-center gap-10 lg:grid-cols-[220px_1fr] lg:gap-10">
        {title ? (
          <p className={`text-body-md max-w-[220px] ${dark ? "text-white" : "text-black"}`}>
            <span className="text-accent-muted">/ </span>
            {title}
          </p>
        ) : null}
        <Marquee
          duration={30}
          fill={2}
          className="min-w-0 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]"
          itemClassName="gap-14 pr-14"
        >
          {items.map((item, i) => (
            <Logo key={item.label} item={item} i={i} dark={dark} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}
