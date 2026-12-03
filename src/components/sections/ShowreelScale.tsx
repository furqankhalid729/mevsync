"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { CtaLink } from "@/components/motion/CtaLink";
import type { DisplayText } from "@/types/content";

const FULL = "inset(0% 0% 0% 0% round 0px)";
const CARD = "inset(14% 6% 14% 6% round 16px)";

/**
 * M9. Tall section with a sticky stage. The media frame is clipped with a scrubbed
 * clip-path from full-bleed down to an inset rounded card. A blurred copy of the poster
 * sits underneath. Reduced motion: no scrub, the section is one screen tall and shows
 * the final card state.
 */
export function ShowreelScale({ data }: { data: DisplayText }) {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          frame.current,
          { clipPath: FULL },
          {
            clipPath: CARD,
            ease: "none",
            scrollTrigger: {
              trigger: section.current,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: section },
  );

  // Optional video: plays muted only while the stage is on screen.
  useEffect(() => {
    const el = video.current;
    const root = section.current;
    if (!el || !root) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void el.play().catch(() => {});
      else el.pause();
    });
    io.observe(root);
    return () => io.disconnect();
  }, []);

  const image = data.image;

  return (
    <section ref={section} aria-label="Studio reel" className="relative motion-safe:h-[220vh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        {image ? (
          <Image
            src={image.src}
            alt=""
            fill
            sizes="100vw"
            aria-hidden="true"
            className="scale-[1.15] object-cover opacity-40 blur-xl"
          />
        ) : null}

        <div
          ref={frame}
          style={{ clipPath: CARD }}
          className="absolute inset-0 overflow-hidden bg-gray-900"
        >
          {image ? (
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="100vw"
              className="object-cover"
            />
          ) : null}
          {data.videoSrc ? (
            <video
              ref={video}
              src={data.videoSrc}
              poster={image?.src}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
          {/* Texture overlay: fine dot grain. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.55)_1px,transparent_1.2px)] bg-size-[5px_5px] opacity-25 mix-blend-overlay"
          />
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-start gap-3 px-5 pb-6 text-white mix-blend-difference md:flex-row md:items-end md:justify-between md:px-8 md:pb-8">
          <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">{data.title}</h2>
          {data.cta ? <CtaLink href={data.cta.href}>{data.cta.label}</CtaLink> : null}
        </div>
      </div>
    </section>
  );
}
