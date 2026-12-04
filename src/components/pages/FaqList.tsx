"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import type { FaqGroup } from "@/content/pages/faqs";

/**
 * Numbered FAQ groups. One answer is open at a time across the whole page;
 * the open question turns bold with a teal slash and its "+" turns into "×".
 * Answers slide open with a grid-rows transition (no height measuring).
 */
export function FaqList({ groups }: { groups: FaqGroup[] }) {
  const base = useId();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-24 md:gap-28">
      {groups.map((g, gi) => (
        <section key={g.id} id={g.id} aria-labelledby={`${base}-${g.id}`} className="scroll-mt-28">
          <h2
            id={`${base}-${g.id}`}
            className="text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.05] font-normal tracking-[-0.045em] text-balance"
          >
            <span className="text-accent-muted">/ </span>
            <span className="font-bold">{gi + 1}.</span> {g.title}
            <span className="text-accent-muted">.</span>
          </h2>

          <ul className="mt-8 md:mt-10">
            {g.items.map((item, i) => {
              const key = `${g.id}-${i}`;
              const isOpen = open === key;
              const panel = `${base}-panel-${key}`;
              return (
                <li key={key} className="border-b border-dotted border-gray-300">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panel}
                      onClick={() => setOpen(isOpen ? null : key)}
                      className={cn(
                        "group flex w-full items-center justify-between gap-6 py-5 text-left text-[15px] leading-snug transition-colors duration-(--duration-fast)",
                        isOpen ? "font-bold text-black" : "text-gray-500 hover:text-black",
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
                          isOpen ? "rotate-45 text-black" : "text-gray-400 group-hover:text-black",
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
                      <div className="flex max-w-[500px] flex-col gap-3 pb-7 text-[14px] leading-[1.55] text-black">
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
