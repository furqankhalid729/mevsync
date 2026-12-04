"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import type { FaqGroup } from "@/content/pages/faqs";

/**
 * Numbered FAQ groups. One answer is open at a time across the whole page;
 * the open question turns bold with a teal slash and its "+" turns into "×".
 * Answers slide open with a grid-rows transition (no height measuring).
 */
export function FaqList({
  groups,
  tone = "light",
  numbered = true,
}: {
  groups: FaqGroup[];
  /** "dark": white text on black. */
  tone?: "light" | "dark";
  /** Prefix group titles with "/ 1." etc. */
  numbered?: boolean;
}) {
  const base = useId();
  const dark = tone === "dark";
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-24 md:gap-28">
      {groups.map((g, gi) => (
        <section key={g.id} id={g.id} aria-labelledby={`${base}-${g.id}`} className="scroll-mt-28">
          <h2
            id={`${base}-${g.id}`}
            className="text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.05] font-normal tracking-[-0.045em] text-balance"
          >
            {numbered ? (
              <>
                <span className="text-accent-muted">/ </span>
                <span className="font-bold">{gi + 1}.</span>{" "}
              </>
            ) : null}
            {g.title}
            <span className="text-accent-muted">.</span>
          </h2>

          <ul className="mt-8 md:mt-10">
            {g.items.map((item, i) => {
              const key = `${g.id}-${i}`;
              const isOpen = open === key;
              const panel = `${base}-panel-${key}`;
              return (
                <li key={key} className={cn("border-b border-dotted", dark ? "border-white/20" : "border-gray-300")}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panel}
                      onClick={() => setOpen(isOpen ? null : key)}
                      className={cn(
                        "group flex w-full items-center justify-between gap-6 py-5 text-left text-[15px] leading-snug transition-colors duration-(--duration-fast)",
                        isOpen
                          ? cn("font-bold", dark ? "text-white" : "text-black")
                          : dark
                            ? "text-white/55 hover:text-white"
                            : "text-gray-500 hover:text-black",
                      )}
                    >
                      <span>
                        <span
                          aria-hidden
                          className={cn(
                            "inline-block overflow-hidden align-bottom text-accent-muted transition-[width,margin] duration-(--duration-arrow) ease-(--ease-default)",
                            isOpen ? "mr-1.5 w-[0.45em]" : "mr-0 w-0",
                          )}
                        >
                          /
                        </span>
                        {item.q}
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "shrink-0 text-[20px] leading-none font-light transition-transform duration-(--duration-default) ease-(--ease-default) motion-reduce:transition-none",
                          isOpen
                            ? cn("rotate-45", dark ? "text-white" : "text-black")
                            : dark
                              ? "text-white/40 group-hover:text-white"
                              : "text-gray-400 group-hover:text-black",
                        )}
                      >
                        +
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panel}
                    role="region"
                    aria-label={item.q}
                    className={cn(
                      "grid transition-[grid-template-rows,visibility] duration-(--duration-card) ease-(--ease-default) motion-reduce:transition-none",
                      isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className={cn("flex max-w-[500px] flex-col gap-3 pb-7 text-[14px] leading-[1.55]", dark ? "text-white" : "text-black")}>
                        {item.a.map((para) => (
                          <p key={para}>{para}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
