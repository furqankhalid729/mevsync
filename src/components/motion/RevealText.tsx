"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, REVEAL_START, SplitText, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/cn";

interface RevealTextProps {
  children: ReactNode;
  as?: ElementType;
  /** `hero` plays immediately (after `delay`), `default` plays once on scroll. */
  variant?: "default" | "hero";
  /** Seconds, only used by the hero variant. */
  delay?: number;
  className?: string;
  id?: string;
}

export function RevealText({
  children,
  as: Tag = "div",
  variant = "default",
  delay = 0.2,
  className,
  id,
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      if (prefersReducedMotion()) {
        gsap.set(el, { opacity: 1 });
        return;
      }

      const hero = variant === "hero";
      let cancelled = false;
      let split: SplitText | undefined;

      // Split only after webfonts are ready so line breaks are correct.
      document.fonts.ready.then(() => {
        if (cancelled) return;
        split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          aria: "auto",
          autoSplit: true,
          onSplit: (self) => {
            gsap.set(el, { opacity: 1 });
            return gsap.from(self.lines, {
              yPercent: 110,
              stagger: 0.08,
              duration: hero ? 0.66 : 0.6,
              delay: hero ? delay : 0,
              scrollTrigger: hero
                ? undefined
                : { trigger: el, start: REVEAL_START, once: true },
            });
          },
        });
      });

      return () => {
        cancelled = true;
        split?.revert();
      };
    },
    { scope: ref, dependencies: [variant, delay] },
  );

  return (
    <Tag
      id={id}
      ref={ref}
      // Hidden only when scripting is enabled, so content stays visible without JS.
      className={cn("[@media(scripting:enabled)]:opacity-0", className)}
    >
      {children}
    </Tag>
  );
}
