"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion, usePrefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { SectionHeading } from "./SectionHeading";
import { glyphs, wordmark } from "./LogoMarquee";
import type { Voice } from "@/types/content";

/*
 * Voices carousel. Two tracks slide together around a fixed centre: company
 * wordmarks on top, avatars below. The centred item is sharp; neighbours are
 * faded and blurred. The active avatar's accent ring fills over ADVANCE_MS and
 * the carousel slides on when it completes. The ring pauses while the section
 * is off screen; reduced motion turns auto-advance off.
 *
 * PLACEHOLDER: company marks are glyph + wordmark stand-ins (same as the logo
 * row); swap for real client logos later.
 */

const ADVANCE_MS = 7000;
const LATTICE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='166' height='288' viewBox='0 0 166 288'%3E%3Cpath d='M0 0H166M0 144H166M0 0V288M0 0L166 288M166 0L0 288' fill='none' stroke='%23000' stroke-opacity='0.06' stroke-width='1'/%3E%3C/svg%3E\")";

interface LeaderVoicesProps {
  title: string;
  subtitle?: string;
  voices: Voice[];
}

/** Signed shortest offset of i from active on a ring of n. */
const rel = (i: number, active: number, n: number) => {
  let d = (i - active) % n;
  if (d > n / 2) d -= n;
  if (d < -n / 2) d += n;
  return d;
};

/** Slot style: slide along x by `step` per position, fade + blur with distance. */
const slot = (d: number, step: string, maxVisible: number): CSSProperties => {
  const a = Math.abs(d);
  return {
    transform: `translateX(calc(-50% + ${d} * ${step}))`,
    opacity: a > maxVisible ? 0 : a === 0 ? 1 : a === 1 ? 0.4 : 0.15,
    filter: a === 0 ? "none" : `blur(${Math.min(a, 2) * 1.5}px)${a ? " grayscale(1)" : ""}`,
    pointerEvents: a > maxVisible ? "none" : undefined,
  };
};

const company = (role: string) => role.split(",").slice(-1)[0].trim();

export function LeaderVoices({ title, subtitle, voices }: LeaderVoicesProps) {
  const uid = useId();
  const reduced = usePrefersReducedMotion();
  const n = voices.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(true);
  const root = useRef<HTMLElement>(null);

  const go = (i: number) => setActive(((i % n) + n) % n);

  // Quote + name crossfade (skip first paint and reduced motion).
  const first = useRef(true);
  useGSAP(
    () => {
      if (first.current) {
        first.current = false;
        return;
      }
      if (prefersReducedMotion()) return;
      gsap.fromTo("[data-fade]", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, ease: "power2.out" });
    },
    { dependencies: [active], scope: root },
  );

  // The timer only runs while the section is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keyboard: arrows move between voices while focus is inside the section.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setActive((a) => (a + 1) % n);
      else if (e.key === "ArrowLeft") setActive((a) => (a - 1 + n) % n);
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [n]);

  const voice = voices[active];
  const ease = "transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none";

  return (
    <section
      ref={root}
      aria-labelledby={`${uid}-heading`}
      aria-roledescription="carousel"
      className="relative overflow-hidden bg-[#f7f7f7] py-20 text-black md:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] [mask-image:radial-gradient(ellipse_55%_70%_at_50%_30%,#000_20%,transparent_75%)]"
        style={{ backgroundImage: LATTICE, backgroundPosition: "center top" }}
      />

      <div className="content-container relative">
        <div id={`${uid}-heading`}>
          <SectionHeading
            title={title}
            subtitle={subtitle}
            className="mx-auto max-w-[860px] text-center font-medium tracking-[-0.05em]"
            dotClassName="text-accent"
            subtitleClassName="text-[#d2d2d2]"
          />
        </div>

        {/* Company marks. */}
        <div className="relative mt-12 h-10 md:mt-16 [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]">
          {voices.map((v, i) => {
            const d = rel(i, active, n);
            return (
              <button
                key={v.name}
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={() => go(i)}
                className={cn("absolute top-0 left-1/2 flex h-10 items-center", ease)}
                style={slot(d, "min(23vw, 300px)", 2)}
              >
                <span className="flex items-center gap-2 text-[19px] leading-none whitespace-nowrap">
                  {glyphs[i % glyphs.length]}
                  <span className={wordmark[i % wordmark.length]}>{company(v.role)}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Quote. */}
        <div
          data-fade
          aria-live="polite"
          className="mx-auto mt-8 flex min-h-[132px] max-w-[600px] items-center justify-center text-center md:mt-10"
        >
          <blockquote className="text-[19px] leading-[1.6] md:text-[21px]">
            <p>{voice.quote}</p>
          </blockquote>
        </div>

        {/* Avatars. */}
        <div className="relative mt-8 h-[84px] md:mt-12">
          {voices.map((v, i) => {
            const d = rel(i, active, n);
            const on = d === 0;
            return (
              <button
                key={v.name}
                type="button"
                aria-label={`Show quote from ${v.name}`}
                aria-current={on ? "true" : undefined}
                onClick={() => go(i)}
                className={cn("absolute top-1/2 left-1/2 -mt-[42px] grid size-[84px] place-items-center rounded-full", ease)}
                style={slot(d, "min(30vw, 470px)", 1)}
              >
                <Image
                  src={v.avatar.src}
                  alt=""
                  width={160}
                  height={160}
                  sizes="80px"
                  className={cn("rounded-full object-cover grayscale transition-[width,height] duration-700", on ? "size-[72px]" : "size-16")}
                />
                {on ? (
                  // Timer ring: fills over ADVANCE_MS, then the carousel advances.
                  <svg viewBox="0 0 100 100" aria-hidden className="pointer-events-none absolute inset-0 -rotate-90">
                    <circle
                      key={active}
                      cx="50"
                      cy="50"
                      r="47"
                      fill="none"
                      stroke="var(--color-accent)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={reduced ? 0 : 1}
                      onAnimationEnd={() => go(active + 1)}
                      style={
                        reduced
                          ? undefined
                          : {
                              animation: `voice-ring ${ADVANCE_MS}ms linear forwards`,
                              animationPlayState: paused ? "paused" : "running",
                            }
                      }
                    />
                  </svg>
                ) : null}
              </button>
            );
          })}
        </div>

        <div data-fade className="mt-4 text-center">
          <p className="text-[22px] leading-tight">{voice.name}</p>
          <p className="mt-1 text-[16px] text-gray-500">{voice.role}</p>
        </div>
      </div>
      <style>{`@keyframes voice-ring { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }`}</style>
    </section>
  );
}
