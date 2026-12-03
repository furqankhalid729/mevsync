"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { articleCategories, articles } from "@/content/pages/insights";
import { ALL, FilterChips } from "./FilterChips";

/** Local-state category filter, same static-rendering rationale as WorkIndex. */
export function InsightsIndex() {
  const [category, setCategory] = useState(ALL);
  const visible = articles.filter((a) => category === ALL || a.category === category);

  return (
    <div>
      <FilterChips label="Filter by category" options={articleCategories} value={category} onChange={setCategory} />
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "article" : "articles"}
      </p>
      <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((a) => (
          <li key={a.slug}>
            <Link href={`/insights/${a.slug}`} data-cursor="view" className="group block">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={a.cover.src}
                  alt={a.cover.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-105 motion-reduce:transition-none"
                />
              </div>
              <p className="mt-5 text-sm uppercase text-gray-600">
                {a.category} / {a.readTime}
              </p>
              <h3 className="mt-2 text-2xl font-semibold leading-tight tracking-tight">{a.title}</h3>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
