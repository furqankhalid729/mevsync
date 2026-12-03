"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { gsap, Flip, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion, usePrefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { SectionHeading } from "./SectionHeading";
import type { Voice } from "@/types/content";

const ADVANCE_MS = 7000;

interface LeaderVoicesProps {
  title: string;
  subtitle?: string;
  voices: Voice[];
}

/**
 * M13. Avatars are tabs (roving tabindex, arrow/Home/End keys). The ring indicator is
 * positioned imperatively and moved with Flip. The quote crossfades. Auto-advance
 * pauses on hover/focus, stops after the user picks a tab, and is off under reduced motion.
 */
export function LeaderVoices({ title, subtitle, voices }: LeaderVoicesProps) {
  const uid = useId();
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacted, setInteracted] = useState(false);

  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const indicator = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);

  const place = useCallback((index: number) => {
    const tab = tabs.current[index];
    const ind = indicator.current;
    if (!tab || !ind) return;
    ind.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`;
    ind.style.width = `${tab.offsetWidth}px`;
    ind.style.height = `${tab.offsetHeight}px`;
    ind.style.opacity = "1";
  }, []);

  const select = useCallback(
    (index: number) => {
      if (index === activeRef.current) return;
      const ind = indicator.current;
      const state = ind ? Flip.getState(ind) : null;
      activeRef.current = index;
      place(index);
      if (state && !prefersReducedMotion()) {
        Flip.from(state, { duration: 0.5, ease: "nk", overwrite: true });
      }
      setActive(index);
    },
    [place],
  );

  // Initial placement + keep aligned on resize.
  useGSAP(
    () => {
      place(activeRef.current);
      const el = list.current;
      if (!el) return;
      const ro = new ResizeObserver(() => place(activeRef.current));
      ro.observe(el);
      return () => ro.disconnect();
    },
    { scope: root },
  );

  // Quote crossfade on change (skip first paint and reduced motion).
  const first = useRef(true);
  useGSAP(
    () => {
      if (first.current) {
        first.current = false;
        return;
      }
      if (prefersReducedMotion() || !panel.current) return;
      gsap.fromTo(panel.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 });
    },
    { dependencies: [active], scope: root },
  );

  const advance = useEffectEvent(() => {
    select((activeRef.current + 1) % voices.length);
  });

  useEffect(() => {
    if (reduced || paused || interacted) return;
    const id = window.setInterval(advance, ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [reduced, paused, interacted]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = voices.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = active === last ? 0 : active + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = active === 0 ? last : active - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next === null) return;
    e.preventDefault();
    setInteracted(true);
    select(next);
    tabs.current[next]?.focus();
  };

  const voice = voices[active];
  const panelId = `${uid}-panel`;

  return (
    <section
      ref={root}
      aria-labelledby={`${uid}-heading`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="bg-white px-5 py-24 text-black md:px-8 md:py-32"
    >
      <div className="mx-auto max-w-[1600px]">
        <div id={`${uid}-heading`}>
          <SectionHeading title={title} subtitle={subtitle} />
        </div>

        <div
          ref={panel}
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${active}`}
          tabIndex={0}
          className="mt-14 min-h-64 max-w-5xl md:mt-20"
        >
          <blockquote className="text-2xl font-medium leading-tight tracking-tight md:text-5xl">
            <p>&ldquo;{voice.quote}&rdquo;</p>
          </blockquote>
          <p className="mt-8 text-base font-medium">{voice.name}</p>
          <p className="text-sm text-gray-600">{voice.role}</p>
        </div>

        <div
          ref={list}
          role="tablist"
          aria-label="Choose a voice"
          onKeyDown={onKeyDown}
          className="relative mt-12 flex flex-wrap gap-3 md:mt-16"
        >
          <span
            ref={indicator}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 rounded-full border-2 border-black opacity-0"
          />
          {voices.map((v, i) => (
            <button
              key={v.name}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={panelId}
              aria-label={`${v.name}, ${v.role}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => {
                setInteracted(true);
                select(i);
              }}
              className="relative rounded-full p-1"
            >
              <Image
                src={v.avatar.src}
                alt=""
                width={56}
                height={56}
                sizes="56px"
                className={cn(
                  "size-12 rounded-full object-cover transition-[filter,opacity] duration-(--duration-fast) md:size-14",
                  i === active ? "opacity-100" : "opacity-50 grayscale hover:opacity-100",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
