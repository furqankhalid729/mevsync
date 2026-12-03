import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/pages/PageHero";
import { caseStudies } from "@/content/pages/work";
import { articles } from "@/content/pages/insights";

export const metadata: Metadata = {
  title: "Archive",
  description: "Every Mevsync project and article in one list.",
};

export default function ArchivePage() {
  const rows = [
    ...caseStudies.map((c) => ({ href: `/work/${c.slug}`, year: c.year, title: c.client, kind: "Work" })),
    ...articles.map((a) => ({ href: `/insights/${a.slug}`, year: a.date.slice(-4), title: a.title, kind: "Insight" })),
  ].sort((a, b) => b.year.localeCompare(a.year));

  return (
    <>
      <PageHero eyebrow="Archive" title="Everything, in order" intro="Projects and articles, newest first." />
      <section className="bg-white px-5 pb-32 md:px-8">
        <ul className="divide-y divide-gray-300 border-y border-gray-300">
          {rows.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="grid grid-cols-[4rem_1fr_auto] items-baseline gap-4 py-5 hover:bg-gray-50 md:grid-cols-[6rem_1fr_auto]">
                <span className="text-sm text-gray-600">{r.year}</span>
                <span className="text-lg font-medium md:text-2xl">{r.title}</span>
                <span className="text-sm uppercase text-gray-600">{r.kind}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
