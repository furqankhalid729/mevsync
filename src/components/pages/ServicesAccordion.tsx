"use client";

import { useState } from "react";
import { services } from "@/content/pages/services";
import { cn } from "@/lib/cn";

/** Disclosure pattern: each row heading contains a button controlling a region. */
export function ServicesAccordion() {
  const [open, setOpen] = useState<string | null>(services[0].id);

  return (
    <div className="border-t border-gray-800">
      {services.map((s) => {
        const isOpen = open === s.id;
        return (
          <section key={s.id} id={s.id} className="scroll-mt-28 border-b border-gray-800">
            <h2>
              <button
                type="button"
                id={`${s.id}-trigger`}
                aria-expanded={isOpen}
                aria-controls={`${s.id}-panel`}
                onClick={() => setOpen(isOpen ? null : s.id)}
                className="flex w-full items-baseline gap-4 py-8 text-left md:gap-10 md:py-12"
              >
                <span className="w-10 shrink-0 text-sm text-gray-500">{s.number}</span>
                <span className="flex-1 text-[clamp(2.5rem,8vw,7rem)] font-semibold leading-none tracking-tighter">
                  {s.title}
                </span>
                <span aria-hidden="true" className={cn("text-4xl transition-transform duration-(--duration-fast) motion-reduce:transition-none", isOpen && "rotate-45")}>
                  +
                </span>
              </button>
            </h2>
            <div
              id={`${s.id}-panel`}
              role="region"
              aria-labelledby={`${s.id}-trigger`}
              className={cn(
                "grid transition-[grid-template-rows] duration-(--duration-default) ease-(--ease-default) motion-reduce:transition-none",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
              inert={!isOpen}
            >
              <div className="overflow-hidden">
                <div className="grid gap-8 pb-12 pl-14 md:grid-cols-2 md:pl-24">
                  <div>
                    <p className="text-xl text-gray-200">{s.summary}</p>
                    <p className="mt-4 max-w-md text-gray-400">{s.description}</p>
                  </div>
                  <ul className="space-y-2 text-lg">
                    {s.offerings.map((o) => (
                      <li key={o} className="flex gap-3">
                        <span aria-hidden="true" className="text-accent">/</span>
                        {o}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
