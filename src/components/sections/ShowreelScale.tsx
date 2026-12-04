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
 * shrinks to a centered card while the heading block rises from below the
 * fold underneath it, then docks exactly into the slot. When the pin releases the frame is already on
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
  const copy = useRef<HTMLDivElement>(null);

  const [first, ...rest] = data.title.split(" ");
  const after = rest.join(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = stage.current!;
        const wrap = copy.current!;
        // Slot rect in stage space, from layout offsets so the copy's slide
        // transform doesn't affect it (this is where the slot ends up).
        const target = () => {
          let el: HTMLElement | null = slot.current!;
          let left = 0;
          let top = 0;
          while (el && el !== st) {
            left += el.offsetLeft;
            top += el.offsetTop;
            el = el.offsetParent as HTMLElement | null;
          }
          return { left, top, width: slot.current!.offsetWidth, height: slot.current!.offsetHeight };
        };
        // Inner content box of the container (inside its side padding).
        const start = () => {
          const cs = getComputedStyle(wrap);
          const pl = parseFloat(cs.paddingLeft);
          const pr = parseFloat(cs.paddingRight);
          return { left: wrap.offsetLeft + pl, width: wrap.clientWidth - pl - pr };
        };
        // Midway card: centered, ~2.2x the slot, high in the stage so the
        // rising heading passes underneath it.
        const mid = () => {
          const t = target();
          const w = t.width * 2.2;
          return { left: (st.clientWidth - w) / 2, top: st.clientHeight * 0.13, width: w, height: t.height * 2.2 };
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "bottom bottom",
            // A short lag smooths wheel steps without feeling detached.
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        tl.fromTo(
          media.current,
          {
            // Start at the content width (same edges as the logo row),
            // close under the previous section.
            left: () => start().left,
            top: () => st.clientHeight * 0.03,
            width: () => start().width,
            height: () => st.clientHeight * 0.97,
            borderRadius: 12,
          },
          {
            left: () => mid().left,
            top: () => mid().top,
            width: () => mid().width,
            height: () => mid().height,
            borderRadius: 8,
            duration: 0.6,
            ease: "none",
          },
          0,
        )
          .to(
            media.current,
            {
              left: () => target().left,
              top: () => target().top,
              width: () => target().width,
              height: () => target().height,
              duration: 0.4,
              ease: "sine.out",
            },
            0.6,
          )
          // Heading block rises from below the fold and settles as the
          // frame docks into its slot.
          .fromTo(wrap, { y: () => st.clientHeight * 0.9 }, { y: 0, duration: 0.9, ease: "none" }, 0.1);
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

        <div ref={copy} className="content-container relative flex h-full flex-col items-center justify-center text-center">
          <h2 className="text-display-xl lg:text-[164px] lg:leading-[136px] text-black">
            <span className="inline-block">{first}</span>{" "}
            <span
              ref={slot}
              className="relative inline-block h-[0.8em] w-[1.45em] overflow-hidden rounded-lg align-[0.02em] motion-safe:opacity-0"
            >
              {mediaInner("320px", false)}
            </span>
            <br />
            <span className="inline-block">
              {after}
              <span className="text-accent-muted">.</span>
            </span>
          </h2>
          {data.body || data.cta ? (
            <div className="flex flex-col items-center">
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
          className="absolute top-[3%] left-[4%] z-10 h-[97%] w-[92%] overflow-hidden rounded-xl bg-gray-900 motion-reduce:hidden"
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
