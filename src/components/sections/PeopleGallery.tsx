"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/motion";
import { CtaLink } from "@/components/motion/CtaLink";
import { cn } from "@/lib/cn";
import type { Img, Link as LinkData } from "@/types/content";

interface Location {
  label: string;
  href?: string;
  images: Img[];
}

interface PeopleGalleryProps {
  title: string;
  subtitle?: string;
  locations: Location[];
  body?: string;
  cta?: LinkData;
}

const SLIDE_MS = 4200;

/**
 * One studio location: images crossfade on a timer (paused off screen and
 * under reduced motion), dots bottom-left pick a slide, the location chip
 * bottom-right links to the studio page.
 */
function LocationSlider({ location, offset }: { location: Location; offset: number }) {
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const n = location.images.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Restarts after every change (auto or picked), so a pick gets a full slot.
  // `offset` staggers the two sliders so they never change together.
  useEffect(() => {
    if (reduced || !visible || n < 2) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % n), SLIDE_MS + offset);
    return () => window.clearTimeout(id);
  }, [index, reduced, visible, n, offset]);

  return (
    <div
      ref={root}
      role="group"
      aria-roledescription="slideshow"
      aria-label={location.label}
      className="relative aspect-[5/4] overflow-hidden rounded-md bg-gray-200"
    >
      {location.images.map((img, i) => (
        <Image
          key={img.src}
          src={img.src}
          alt={img.alt}
          fill
          sizes="(min-width: 640px) 640px, 92vw"
          aria-hidden={i !== index}
          className={cn(
            "object-cover transition-[opacity,scale] duration-1000 ease-out motion-reduce:transition-none",
            i === index ? "scale-100 opacity-100" : "scale-[1.04] opacity-0",
          )}
        />
      ))}

      <div className="absolute bottom-6 left-6 flex items-center gap-1.5">
        {location.images.map((img, i) => {
          const active = i === index;
          return (
            <button
              key={img.src}
              type="button"
              aria-label={`Show photo ${i + 1} of ${n}`}
              aria-current={active ? "true" : undefined}
              onClick={() => setIndex(i)}
              className="grid size-6 place-items-center"
            >
              {active ? (
                <span className="relative grid size-5 place-items-center">
                  <svg viewBox="0 0 20 20" className="absolute inset-0 size-5 -rotate-90">
                    <circle cx="10" cy="10" r="8.5" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.6" />
                    {!reduced && n > 1 ? (
                      <circle
                        key={`${index}-${visible}`}
                        cx="10"
                        cy="10"
                        r="8.5"
                        fill="none"
                        stroke="var(--color-accent)"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        pathLength={1}
                        className="dot-progress"
                        style={{ animationDuration: `${SLIDE_MS + offset}ms` }}
                      />
                    ) : (
                      <circle cx="10" cy="10" r="8.5" fill="none" stroke="var(--color-accent)" strokeWidth="1.6" />
                    )}
                  </svg>
                  <span className="size-1.5 rounded-full bg-white" />
                </span>
              ) : (
                <span className="size-2 rounded-full bg-white/45 transition-colors duration-300 hover:bg-white/80" />
              )}
            </button>
          );
        })}
      </div>

      {location.href ? (
        <Link
          href={location.href}
          className="absolute right-6 bottom-6 rounded-sm bg-white/20 px-3 py-1.5 text-body-xs leading-none font-bold text-white/90 uppercase backdrop-blur-sm transition-colors hover:bg-white/30"
        >
          {location.label} <span aria-hidden>↗</span>
        </Link>
      ) : (
        <span className="absolute right-6 bottom-6 rounded-sm bg-white/20 px-3 py-1.5 text-body-xs leading-none font-bold text-white/90 uppercase backdrop-blur-sm">
          {location.label}
        </span>
      )}
    </div>
  );
}

/**
 * "Inspired by people." One oversized line of type that slides sideways as
 * the page scrolls (scrubbed), over two studio-location slideshows at content
 * width, then a short paragraph and CTA.
 * Reduced motion: the line stays put and is clipped at the right edge.
 */
export function PeopleGallery({ title, subtitle, locations, body, cta }: PeopleGalleryProps) {
  const root = useRef<HTMLElement>(null);
  const line = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = line.current!;
        // Overflow beyond the viewport, so the full line passes by once.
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
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="people-heading"
      className="overflow-x-clip bg-white pt-24 pb-24 text-black md:pt-40 md:pb-32"
    >
      <h2
        ref={line}
        id="people-heading"
        className="w-max pl-(--spacing-safe-area) text-[clamp(5rem,16.5vw,19rem)] leading-[0.9] font-medium tracking-[-0.05em] whitespace-nowrap will-change-transform"
      >
        {title}
        <span className="text-accent">.</span>
        {subtitle ? <span className="sr-only"> {subtitle}</span> : null}
      </h2>

      {/* Three locations sit in one row; two (or four) in pairs. */}
      <div
        className={`content-container mt-6 grid grid-cols-1 gap-7 md:mt-8 ${locations.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2"}`}
      >
        {locations.map((loc, i) => (
          <LocationSlider key={loc.label} location={loc} offset={i * 1400} />
        ))}
      </div>

      {body || cta ? (
        <div className="content-container mt-20 flex flex-col items-center gap-14 text-center md:mt-28">
          {body ? <p className="text-body-md max-w-[580px] text-black">{body}</p> : null}
          {cta ? (
            <CtaLink href={cta.href} size="lg" className="text-black">
              {cta.label}
            </CtaLink>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
