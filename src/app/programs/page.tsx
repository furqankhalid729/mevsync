import type { Metadata } from "next";
import { PageHero } from "@/components/pages/PageHero";
import { CtaLink } from "@/components/motion/CtaLink";
import { programs } from "@/content/pages/programs";

export const metadata: Metadata = {
  title: "Programs",
  description: "Five fixed-scope Mevsync programs, from Foundation to Product Discovery.",
};

export default function ProgramsPage() {
  return (
    <>
      <PageHero
        eyebrow="Programs"
        title="Fixed scope, clear results"
        intro="Packaged engagements with a defined timeline, deliverables and price."
      />
      <section className="bg-white px-5 pb-32 md:px-8">
        <ul className="grid gap-6 lg:grid-cols-2">
          {programs.map((p) => (
            <li key={p.id}>
              <article id={p.id} className="flex h-full scroll-mt-28 flex-col border border-gray-300 p-6 md:p-10">
                <header className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase text-gray-600">{p.number} / {p.audience}</p>
                    <h2 className="mt-3 text-4xl font-semibold tracking-tighter md:text-5xl">{p.title}</h2>
                  </div>
                  <p className="shrink-0 rounded-full bg-tint-warm px-4 py-2 text-sm uppercase">{p.timeline}</p>
                </header>
                <p className="mt-6 text-lg text-gray-700">{p.summary}</p>
                <h3 className="mt-8 text-sm uppercase text-gray-600">What you get</h3>
                <ul className="mt-3 space-y-2">
                  {p.gets.map((g) => (
                    <li key={g} className="flex gap-3">
                      <span aria-hidden="true" className="text-accent-dark">/</span>
                      {g}
                    </li>
                  ))}
                </ul>
                <dl className="mt-auto border-t border-gray-300 pt-4 text-sm uppercase">
                  <dt className="inline text-gray-600">Timeline: </dt>
                  <dd className="inline">{p.timeline}</dd>
                </dl>
              </article>
            </li>
          ))}
        </ul>
      </section>
      <section className="bg-black px-5 py-24 text-white md:px-8" data-header-theme="dark">
        <p className="max-w-xl text-2xl">Not sure which program fits? Tell us where you are and we will point you to the right one.</p>
        <CtaLink href="/contact" className="mt-8">Let&apos;s talk</CtaLink>
      </section>
    </>
  );
}
