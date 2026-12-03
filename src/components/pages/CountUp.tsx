"use client";

import { useRef } from "react";
import { gsap, REVEAL_START, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

interface CountUpProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/** Counts from 0 to `value` once on scroll. Final value is rendered by default (SSR, no-JS, reduced motion). */
export function CountUp({ value, prefix = "", suffix = "", className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const decimals = Number.isInteger(value) ? 0 : 1;
  const format = (n: number) =>
    `${prefix}${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const state = { n: 0 };
      el.textContent = format(0);
      gsap.to(state, {
        n: value,
        duration: 1.6,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = format(state.n);
        },
        onComplete: () => {
          el.textContent = format(value);
        },
        scrollTrigger: { trigger: el, start: REVEAL_START, once: true },
      });
    },
    { scope: ref, dependencies: [value, prefix, suffix] },
  );

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}
