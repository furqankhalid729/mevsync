"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { CtaLink } from "@/components/motion/CtaLink";
import type { DisplayText } from "@/types/content";

/*
 * Showreel -> heading. A tall section with a sticky stage. The stage is laid
 * out in its final state: a big heading with an inline media slot after the
 * first word ("Build [video] clarity."), then the body and CTA.
 *
 * A floating media frame starts almost full-screen and, scrubbed by scroll,
 * shrinks and travels until it sits exactly on the slot; the heading copy
 * fades in over the last part. When the pin releases the frame is already on
 * the slot, so the heading just scrolls on with the video inside it.
 *
 * Reduced motion: no pin, no floating frame; the slot shows the media.
 */

// Faint triangular lattice behind the heading (60 degree lines).
const LATTICE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='166' height='288' viewBox='0 0 166 288'%3E%3Cpath d='M0 0H166M0 144H166M0 0V288M0 0L166 288M166 0L0 288' fill='none' stroke='%23000' stroke-opacity='0.07' stroke-width='1'/%3E%3C/svg%3E\")";

export function ShowreelScale({ data }: { data: DisplayText }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const [first, ...rest] = data.title.split(" ");
  const after = rest.join(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = stage.current!;
        // Slot rect relative to the stage (both move together while pinned).
        const target = () => {
          const s = st.getBoundingClientRect();
          const r = slot.current!.getBoundingClientRect();
          return { left: r.left - s.left, top: r.top - s.top, width: r.width, height: r.height };
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        tl.fromTo(
          media.current,
          {
            left: () => st.clientWidth * 0.04,
            top: () => st.clientHeight * 0.12,
            width: () => st.clientWidth * 0.92,
            height: () => st.clientHeight * 0.95,
            borderRadius: 12,
          },
          {
            left: () => target().left,
            top: () => target().top,
            width: () => target().width,
            height: () => target().height,
            borderRadius: 8,
            duration: 1,
            ease: "power1.inOut",
          },
          0,
        ).fromTo(
          ".showreel-copy",
          { autoAlpha: 0, y: 40 },
          { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" },
          0.6,
        );
      });
    },
    { scope: section },
  );

  // Optional video: plays muted only while the section is on screen.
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
  const mediaInner = (sizes: string, withVideo: boolean) => (
    <>
      {image ? <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover" /> : null}
      {withVideo && data.videoSrc ? (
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
    </>
  );

  return (
    <section ref={section} aria-label={data.title} className="relative motion-safe:h-[260vh]">
      <div ref={stage} className="relative h-svh overflow-hidden motion-safe:sticky motion-safe:top-0">
        {/* Lattice backdrop, faded towards the edges. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_55%_at_50%_45%,#000_30%,transparent_80%)]"
          style={{ backgroundImage: LATTICE, backgroundPosition: "center" }}
        />

        <div className="content-container relative flex h-full flex-col items-center justify-center text-center">
          <h2 className="text-display-xl lg:text-[164px] lg:leading-[136px] text-black">
            <span className="showreel-copy inline-block">{first}</span>{" "}
            <span
              ref={slot}
              className="relative inline-block h-[0.8em] w-[1.45em] overflow-hidden rounded-lg align-[0.02em] motion-safe:opacity-0"
            >
              {mediaInner("320px", false)}
            </span>
            <br />
            <span className="showreel-copy inline-block">
              {after}
              <span className="text-accent-muted">.</span>
            </span>
          </h2>
          {data.body || data.cta ? (
            <div className="showreel-copy flex flex-col items-center">
              <div aria-hidden className="space-h-lg" />
              {data.body ? <p className="text-body-md max-w-[780px] text-black">{data.body}</p> : null}
              <div aria-hidden className="space-h-xs" />
              {data.cta ? (
                <CtaLink href={data.cta.href} size="lg" className="text-black">
                  {data.cta.label}
                </CtaLink>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Floating frame: starts near full-screen, lands on the slot. */}
        <div
          ref={media}
          aria-hidden
          className="absolute top-[12%] left-[4%] z-10 h-[95%] w-[92%] overflow-hidden rounded-xl bg-gray-900 motion-reduce:hidden"
        >
          {mediaInner("100vw", true)}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.55)_1px,transparent_1.2px)] bg-size-[5px_5px] opacity-25 mix-blend-overlay"
          />
        </div>
      </div>
    </section>
  );
}
