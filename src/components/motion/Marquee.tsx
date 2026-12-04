"use client";

import { useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/cn";

interface MarqueeProps {
  children: ReactNode;
  /** Seconds for one full loop at rest. */
  duration?: number;
  /** How many times the children repeat inside one half (fill wide screens). */
  fill?: number;
  /** Show a visible pause/play button (WCAG 2.2.2). */
  showPauseButton?: boolean;
  className?: string;
  /** Classes for each repeated copy (spacing between loops). */
  itemClassName?: string;
  /** Scroll left-to-right instead. */
  reverse?: boolean;
}

export function Marquee({
  children,
  duration = 30,
  fill = 2,
  showPauseButton = false,
  className,
  itemClassName = "pr-12",
  reverse = false,
}: MarqueeProps) {
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const loop = useRef<gsap.core.Tween | null>(null);
  const hovered = useRef(false);
  const userPaused = useRef(false);
  const [paused, setPaused] = useState(false);

  useGSAP(
    () => {
      if (reduced || !track.current) return;

      const tween = gsap.fromTo(track.current, { xPercent: reverse ? -50 : 0 }, {
        xPercent: reverse ? 0 : -50,
        repeat: -1,
        ease: "none",
        duration,
      });
      loop.current = tween;

      const settle = () => {
        if (hovered.current || userPaused.current) return;
        gsap.to(tween, {
          timeScale: 1,
          duration: 0.8,
          ease: "power2.out",
          overwrite: true,
        });
      };

      ScrollTrigger.create({
        onUpdate: (self) => {
          if (hovered.current || userPaused.current) return;
          tween.timeScale(1 + Math.abs(self.getVelocity()) / 800);
          settle();
        },
      });

      const el = root.current;
      const enter = () => {
        hovered.current = true;
        gsap.to(tween, { timeScale: 0, duration: 0.4, overwrite: true });
      };
      const leave = () => {
        hovered.current = false;
        settle();
      };
      el?.addEventListener("pointerenter", enter);
      el?.addEventListener("pointerleave", leave);

      return () => {
        el?.removeEventListener("pointerenter", enter);
        el?.removeEventListener("pointerleave", leave);
        loop.current = null;
      };
    },
    { scope: root, dependencies: [reduced, duration, reverse] },
  );

  const togglePause = () => {
    const next = !userPaused.current;
    userPaused.current = next;
    setPaused(next);
    if (loop.current) {
      gsap.to(loop.current, {
        timeScale: next ? 0 : 1,
        duration: 0.3,
        overwrite: true,
      });
    }
  };

  // Static fallback: a plain wrapped list, no duplicates.
  if (reduced) {
    return (
      <div className={cn("flex flex-wrap", className)}>
        <div className={cn("flex flex-wrap", itemClassName)}>{children}</div>
      </div>
    );
  }

  return (
    <div ref={root} className={cn("relative overflow-hidden", className)}>
      <div ref={track} className="flex w-max will-change-transform">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0">
            {Array.from({ length: fill }, (_, copy) => (
              <div
                key={copy}
                aria-hidden={half === 0 && copy === 0 ? undefined : true}
                inert={half === 0 && copy === 0 ? undefined : true}
                className={cn("flex shrink-0 items-center", itemClassName)}
              >
                {children}
              </div>
            ))}
          </div>
        ))}
      </div>
      {showPauseButton && (
        <button
          type="button"
          onClick={togglePause}
          aria-pressed={paused}
          className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/70 px-3 py-1 text-xs font-medium uppercase text-white"
        >
          {paused ? "Play" : "Pause"}
        </button>
      )}
    </div>
  );
}
