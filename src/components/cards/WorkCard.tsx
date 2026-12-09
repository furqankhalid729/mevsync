"use client";

import { useRef } from "react";
import Link from "next/link";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import type { WorkCard as WorkCardData } from "@/types/content";

/**
 * M10/M11. Media is parallaxed on scroll, scales slightly on hover and plays an
 * optional video on hover/focus. Tag chip sits inside the media; the title
 * reads "CLIENT (INDUSTRY)" and gains an accent slash on hover.
 */
/** size "sm": the denser 4-column grid on inner pages. */
export function WorkCard({ card, size = "md" }: { card: WorkCardData; size?: "md" | "sm" }) {
  const sm = size === "sm";
  const video = useRef<HTMLVideoElement>(null);

  const play = () => void video.current?.play().catch(() => {});
  const stop = () => video.current?.pause();

  return (
    <Link
      href={`/impact/${card.slug}`}
      aria-label={`View project: ${card.client}`}
      onPointerEnter={play}
      onPointerLeave={stop}
      onFocus={play}
      onBlur={stop}
      className={`group flex flex-col text-white ${sm ? "gap-4" : "gap-6"}`}
    >
      <div className="relative overflow-hidden rounded-md bg-gray-900">
        <div className="transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          <ParallaxImage
            src={card.image.src}
            alt={card.image.alt}
            sizes={sm ? "(min-width: 768px) 320px, 78vw" : "(min-width: 768px) 640px, 78vw"}
            className="aspect-[5/4]"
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
        {/* Tag chip, bottom-right inside the media. */}
        <span
          className={`absolute rounded-sm bg-white/15 font-bold uppercase leading-none tracking-[-0.01em] text-white/80 backdrop-blur-sm ${sm ? "right-3 bottom-3 px-2 py-1 text-caption" : "right-6 bottom-6 px-3 py-1.5 text-body-xs"}`}
        >
          {card.tag}
        </span>
      </div>
      <div className={`flex flex-col ${sm ? "gap-1.5" : "gap-2"}`}>
        <h3 className={`leading-tight font-bold uppercase tracking-[-0.02em] ${sm ? "text-body-xs" : "text-heading-sm"}`}>
          <span
            aria-hidden="true"
            className="mr-0 inline-block w-0 overflow-hidden align-bottom text-accent transition-[width,margin] duration-(--duration-arrow) ease-(--ease-default) group-hover:mr-1.5 group-hover:w-[0.4em] group-focus-visible:mr-1.5 group-focus-visible:w-[0.4em]"
          >
            /
          </span>
          {card.client} <span className="font-medium text-gray-500">({card.industry})</span>
        </h3>
        <p className={sm ? "text-body-xs leading-[1.4] text-white" : "text-body-md text-white"}>{card.summary}</p>
      </div>
    </Link>
  );
}
