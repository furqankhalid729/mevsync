"use client";

import { useId, useState } from "react";
import { RollingLink } from "@/components/motion/RollingLink";
import type { Link } from "@/types/content";
import { cn } from "@/lib/cn";

/** Accordion below the footer breakpoint, always-open column above it. */
export function FooterColumn({ title, links }: { title: string; links: Link[] }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="border-t border-white/20 footer:border-t-0">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between py-4 text-left text-sm font-medium uppercase text-gray-400 footer:pointer-events-none footer:py-0 footer:pb-4"
        >
          {title}
          <span
            aria-hidden="true"
            className={cn(
              "transition-transform duration-(--duration-fast) footer:hidden",
              open && "rotate-45",
            )}
          >
            +
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        className={cn(
          "grid transition-[grid-template-rows,visibility] duration-(--duration-card) ease-(--ease-default) footer:grid-rows-[1fr] footer:visible",
          open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
        )}
      >
        <ul className="min-h-0 space-y-2 overflow-hidden pb-4 footer:pb-0">
          {links.map((link) => (
            <li key={link.label}>
              <RollingLink href={link.href}>{link.label}</RollingLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
