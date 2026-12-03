import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/pages/PageHero";
import { caseStudies } from "@/content/pages/work";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "What Mevsync clients say (placeholder quotes).",
};

export default function TestimonialsPage() {
  return (
    <>
      <PageHero tone="dark" eyebrow="Testimonials" title="In their words" intro="Placeholder voices from fictional partners." />
      <section className="bg-black px-5 pb-32 text-white md:px-8" data-header-theme="dark">
        <ul className="grid gap-px bg-gray-800 md:grid-cols-2">
          {caseStudies.map((c) => (
            <li key={c.slug} className="bg-black p-8 md:p-12">
              <figure>
                <blockquote className="text-2xl font-medium leading-snug tracking-tight">
                  <p>&ldquo;{c.quote.text}&rdquo;</p>
                </blockquote>
                <figcaption className="mt-6 text-sm uppercase text-gray-400">
                  {c.quote.name}, {c.quote.role}
                </figcaption>
              </figure>
              <Link href={`/work/${c.slug}`} className="mt-6 inline-block text-sm uppercase underline underline-offset-4">
                Read the case
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
