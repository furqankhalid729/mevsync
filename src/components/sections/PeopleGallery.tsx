"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import type { Img } from "@/types/content";

interface PeopleGalleryProps {
  title: string;
  subtitle?: string;
  images: Img[];
}

/**
 * "Inspired by people." One oversized line of type that slides sideways as
 * the page scrolls (scrubbed), over a two-column photo grid at content width.
 * Reduced motion: the line stays put and is clipped at the right edge.
 */
export function PeopleGallery({ title, subtitle, images }: PeopleGalleryProps) {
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

      <ul
        aria-label="People gallery"
        className="content-container mt-6 grid grid-cols-1 gap-x-7 gap-y-7 sm:grid-cols-2 md:mt-8"
      >
        {images.map((img) => (
          <li key={img.src}>
            <ParallaxImage
              src={img.src}
              alt={img.alt}
              sizes="(min-width: 640px) 640px, 92vw"
              className="aspect-[4/3] rounded-md"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
