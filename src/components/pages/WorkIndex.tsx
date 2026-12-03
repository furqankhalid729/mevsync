"use client";

import Link from "next/link";
import { useState } from "react";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { caseStudies, industries } from "@/content/pages/work";
import { ALL, FilterChips } from "./FilterChips";

/**
 * Filtering is local state (not a search param) so /work stays fully static:
 * all cards are in the prerendered HTML and filtering just hides non-matching ones.
 */
export function WorkIndex() {
  const [industry, setIndustry] = useState(ALL);
  const visible = caseStudies.filter((c) => industry === ALL || c.industry === industry);

  return (
    <div>
      <FilterChips label="Filter by industry" options={industries} value={industry} onChange={setIndustry} />
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>
      <ul className="mt-12 grid gap-x-8 gap-y-16 md:grid-cols-2">
        {visible.map((c, i) => (
          <li key={c.slug} className={i % 2 === 1 ? "md:mt-24" : undefined}>
            <Link href={`/work/${c.slug}`} data-cursor="view" className="group block">
              <div className="overflow-hidden">
                <div className="transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-[1.04] motion-reduce:transition-none">
                  <ParallaxImage
                    src={c.cover.src}
                    alt={c.cover.alt}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="aspect-[4/5]"
                  />
                </div>
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm uppercase text-gray-500">
                    {c.tag} / {c.industry}
                  </p>
                  <h3 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{c.client}</h3>
                  <p className="mt-2 max-w-sm text-gray-400">{c.oneLiner}</p>
                </div>
                <span
                  aria-hidden="true"
                  className="text-2xl transition-transform duration-(--duration-arrow) ease-(--ease-default) group-hover:translate-x-1 motion-reduce:transition-none"
                >
                  →
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
