"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/motion";

const SIZE = 12;
const GROWN = 88;

export function Cursor() {
  const fine = useMediaQuery("(pointer: fine)");
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = dot.current;
      if (!enabled || !el) return;

      gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });
      const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });

      const onMove = (e: PointerEvent) => {
        x(e.clientX);
        y(e.clientY);
        gsap.to(el, { opacity: 1, duration: 0.3, overwrite: "auto" });
      };
      const onOver = (e: PointerEvent) => {
        const target = (e.target as Element).closest<HTMLElement>("[data-cursor]");
        const grown = !!target;
        if (label.current) {
          const text = target?.dataset.cursor ?? "";
          label.current.textContent = text === "true" ? "" : text;
        }
        gsap.to(el, {
          width: grown ? GROWN : SIZE,
          height: grown ? GROWN : SIZE,
          duration: 0.4,
          overwrite: "auto",
        });
      };
      const onLeave = () => gsap.to(el, { opacity: 0, duration: 0.3 });

      window.addEventListener("pointermove", onMove);
      document.addEventListener("pointerover", onOver);
      document.documentElement.addEventListener("pointerleave", onLeave);
      return () => {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerover", onOver);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      };
    },
    { dependencies: [enabled] },
  );

  if (!enabled) return null;

  return (
    <div
      ref={dot}
      aria-hidden="true"
      style={{ width: SIZE, height: SIZE }}
      className="pointer-events-none fixed left-0 top-0 z-[70] flex items-center justify-center rounded-full bg-accent opacity-0"
    >
      <span ref={label} className="text-xs font-medium uppercase text-black" />
    </div>
  );
}
