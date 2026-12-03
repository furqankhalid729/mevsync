"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { prefersReducedMotion } from "@/lib/motion";
import { SectionHeading } from "./SectionHeading";
import type { Img } from "@/types/content";

interface PeopleGalleryProps {
  title: string;
  subtitle?: string;
  images: Img[];
}

const buttonClass =
  "inline-flex size-12 items-center justify-center rounded-full border border-black text-xl transition-colors duration-(--duration-fast) hover:bg-black hover:text-white focus-visible:bg-black focus-visible:text-white disabled:pointer-events-none disabled:opacity-30";

/**
 * M14. Native scroll-snap track (works with touch, trackpad and keyboard) with labelled
 * prev/next buttons. Each image has the scrubbed parallax.
 */
export function PeopleGallery({ title, subtitle, images }: PeopleGalleryProps) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    el.scrollBy({
      left: dir * (first.offsetWidth + 16),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <section
      aria-labelledby="people-heading"
      className="overflow-hidden bg-white px-5 py-24 text-black md:px-8 md:py-32"
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div id="people-heading">
            <SectionHeading title={title} subtitle={subtitle} />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              aria-label="Previous images"
              disabled={edge.start}
              onClick={() => scrollByCard(-1)}
              className={buttonClass}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              aria-label="Next images"
              disabled={edge.end}
              onClick={() => scrollByCard(1)}
              className={buttonClass}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <ul
          ref={track}
          aria-label="People gallery"
          onScroll={measure}
          className="-mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:-mx-8 md:mt-16 md:px-8 [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, i) => (
            <li
              key={img.src}
              className={`w-[72vw] shrink-0 snap-start sm:w-[42vw] lg:w-[28vw] ${i % 2 ? "md:mt-16" : ""}`}
            >
              <ParallaxImage
                src={img.src}
                alt={img.alt}
                sizes="(min-width: 1024px) 28vw, (min-width: 640px) 42vw, 72vw"
                className="aspect-[3/4] rounded-2xl"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
