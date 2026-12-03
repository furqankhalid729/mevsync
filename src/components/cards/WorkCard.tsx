"use client";

import Link from "next/link";
import { useRef } from "react";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import type { WorkCard as WorkCardData } from "@/types/content";

/**
 * M10/M11. Media is parallaxed on scroll (ParallaxImage), scales on hover over
 * --duration-card, and plays an optional video on hover/focus.
 */
export function WorkCard({ card }: { card: WorkCardData }) {
  const video = useRef<HTMLVideoElement>(null);

  const play = () => void video.current?.play().catch(() => {});
  const stop = () => video.current?.pause();

  return (
    <Link
      href={`/work/${card.slug}`}
      data-cursor="View"
      onPointerEnter={play}
      onPointerLeave={stop}
      onFocus={play}
      onBlur={stop}
      className="group flex flex-col gap-5 text-white"
    >
      <div className="relative overflow-hidden rounded-2xl bg-gray-900">
        <div className="transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          <ParallaxImage
            src={card.image.src}
            alt={card.image.alt}
            sizes="(min-width: 768px) 45vw, 78vw"
            className="aspect-[4/5]"
          />
          {card.videoSrc ? (
            <video
              ref={video}
              src={card.videoSrc}
              poster={card.image.src}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-(--duration-card) group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          ) : null}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <span className="rounded-full border border-gray-700 px-3 py-1 text-xs font-medium uppercase text-gray-300">
            {card.tag}
          </span>
          <span className="text-sm text-gray-500">( {card.industry} )</span>
        </div>
        <h3 className="flex items-center gap-3 text-3xl font-semibold tracking-tight md:text-4xl">
          {card.client}
          <span
            aria-hidden="true"
            className="text-accent transition-transform duration-(--duration-arrow) ease-(--ease-default) group-hover:translate-x-2 motion-reduce:transition-none"
          >
            →
          </span>
        </h3>
        <p className="max-w-md text-base text-gray-400">{card.summary}</p>
      </div>
    </Link>
  );
}
