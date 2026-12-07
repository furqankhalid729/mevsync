"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/cn";
import type { Img } from "@/types/content";

interface CrossfadeProps {
  images: Img[];
  className?: string;
  /** Milliseconds each image stays up. */
  interval?: number;
  sizes?: string;
  priority?: boolean;
}

/**
 * Images crossfading in place on a timer. Pauses off screen and under reduced
 * motion. Inactive images are hidden from assistive tech.
 */
export function Crossfade({ images, className, interval = 3800, sizes = "100vw", priority }: CrossfadeProps) {
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const n = images.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !visible || n < 2) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % n), interval);
    return () => window.clearTimeout(id);
  }, [index, reduced, visible, n, interval]);

  return (
    <div ref={root} className={cn("relative overflow-hidden", className)}>
      {images.map((img, i) => (
        <Image
          key={img.src}
          src={img.src}
          alt={img.alt}
          fill
          sizes={sizes}
          priority={priority && i === 0}
          aria-hidden={i !== index}
          className={cn(
            "object-cover transition-[opacity,scale] duration-1000 ease-out motion-reduce:transition-none",
            i === index ? "scale-100 opacity-100" : "scale-[1.04] opacity-0",
          )}
        />
      ))}
    </div>
  );
}
