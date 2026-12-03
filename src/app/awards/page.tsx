import type { Metadata } from "next";
import { PageHero } from "@/components/pages/PageHero";
import { awardOrgs } from "@/content/pages/awards";

export const metadata: Metadata = {
  title: "Awards",
  description: "Recognition for Mevsync work, grouped by organisation (placeholder data).",
};

export default function AwardsPage() {
  return (
    <>
      <PageHero tone="dark" eyebrow="Awards" title="Recognition" intro="Juries come and go, but the work speaks. Placeholder organisations and results." />
      <section className="bg-black px-5 pb-32 text-white md:px-8" data-header-theme="dark">
        <div className="space-y-16">
          {awardOrgs.map((o) => {
            const id = `org-${o.org.replace(/\s/g, "-")}`;
            return (
              <section key={o.org} aria-labelledby={id}>
                <h2
                  id={id}
                  className="flex items-baseline justify-between gap-4 border-b border-gray-700 pb-4 text-3xl font-semibold tracking-tight md:text-5xl"
                >
                  {o.org}
                  <span className="text-gray-500" aria-label={`${o.count} awards`}>({o.count})</span>
                </h2>
                <table className="w-full text-left">
                  <caption className="sr-only">{o.org} awards</caption>
                  <thead className="sr-only">
                    <tr><th>Year</th><th>Award</th><th>Project</th></tr>
                  </thead>
                  <tbody>
                    {o.items.map((it) => (
                      <tr key={`${it.year}-${it.title}-${it.project}`} className="border-b border-gray-800 align-baseline">
                        <td className="w-20 py-4 text-sm text-gray-500 md:w-32">{it.year}</td>
                        <td className="py-4 pr-4 text-lg">{it.title}</td>
                        <td className="py-4 text-right text-gray-400">{it.project}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            );
          })}
        </div>
      </section>
    </>
  );
}
