"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

interface SlidingHeadingProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
}

/**
 * One oversized line of type that slides sideways as the page scrolls past
 * (scrubbed), so the whole line is read once. Reduced motion: it stays put
 * and is clipped at the right edge.
 */
export function SlidingHeading({ children, id, className }: SlidingHeadingProps) {
  const line = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const el = line.current!;
      const overflow = () => Math.max(0, el.scrollWidth - window.innerWidth);
      gsap.fromTo(
        el,
        { x: () => window.innerWidth * 0.12 },
        {
          x: () => -overflow() - window.innerWidth * 0.05,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        },
      );
    });
  });

  return (
    <h2
      ref={line}
      id={id}
      className={cn(
        "w-max pl-(--spacing-safe-area) text-[clamp(5rem,16.5vw,19rem)] leading-[0.9] font-medium tracking-[-0.05em] whitespace-nowrap will-change-transform",
        className,
      )}
    >
      {children}
    </h2>
  );
}
