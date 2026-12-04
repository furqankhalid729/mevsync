"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/cn";
import type { Service } from "@/content/pages/services";

const SLIDE_MS = 3600;

/**
 * One service: images crossfade on a timer (paused off screen and under
 * reduced motion), then "/Name" on the left and the description on the right.
 */
function ServiceCard({ service, offset, href }: { service: Service; offset: number; href?: string }) {
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const n = service.images.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // `offset` staggers the cards so they never change on the same beat.
  useEffect(() => {
    if (reduced || !visible || n < 2) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % n), SLIDE_MS + offset);
    return () => window.clearTimeout(id);
  }, [index, reduced, visible, n, offset]);

  return (
    <article ref={root} id={service.id} aria-labelledby={`${service.id}-title`} className="scroll-mt-28 transition-[filter,opacity] duration-(--duration-card) ease-(--ease-default) motion-reduce:transition-none">
      <div className="relative aspect-[5/4] overflow-hidden rounded-md bg-gray-900">
        {service.images.map((img, i) => (
          <Image
            key={img.src}
            src={img.src}
            alt={img.alt}
            fill
            sizes="(min-width: 768px) 640px, 92vw"
            aria-hidden={i !== index}
            className={cn(
              "object-cover transition-[opacity,scale] duration-1000 ease-out motion-reduce:transition-none",
              i === index ? "scale-100 opacity-100" : "scale-[1.04] opacity-0",
            )}
          />
        ))}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-6">
        <h2
          id={`${service.id}-title`}
          className="text-[clamp(2rem,3vw,2.75rem)] leading-none font-normal tracking-[-0.04em]"
        >
          {href ? (
            <Link href={href} className="group/title inline-flex items-baseline">
              <span className="text-accent">/</span>
              {service.title}
              <span aria-hidden className="ml-2 text-[0.6em] transition-transform duration-(--duration-arrow) group-hover/title:translate-x-1">
                →
              </span>
            </Link>
          ) : (
            <>
              <span className="text-accent">/</span>
              {service.title}
            </>
          )}
        </h2>
        <p className="max-w-[300px] text-[14px] leading-[1.45] text-white">{service.description}</p>
      </div>
    </article>
  );
}

/** `linked`: ids of services that have their own detail page. */
export function ServiceCards({ services, linked = [] }: { services: Service[]; linked?: string[] }) {
  return (
    <div className="grid gap-x-7 gap-y-16 md:grid-cols-2 md:gap-y-20 md:[&:has(>article:hover)>article:not(:hover)]:opacity-70 md:[&:has(>article:hover)>article:not(:hover)]:blur-[2px]">
      {services.map((s, i) => (
        <ServiceCard
          key={s.id}
          service={s}
          offset={i * 900}
          href={linked.includes(s.id) ? `/services/${s.id}` : undefined}
        />
      ))}
    </div>
  );
}
