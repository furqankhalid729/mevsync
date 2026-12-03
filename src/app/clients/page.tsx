import type { Metadata } from "next";
import { PageHero } from "@/components/pages/PageHero";
import { clients } from "@/content/pages/faqs";

export const metadata: Metadata = {
  title: "Clients",
  description: "Partners we have built with (fictional placeholders).",
};

export default function ClientsPage() {
  return (
    <>
      <PageHero eyebrow="Clients" title="Teams we build with" intro="Fictional placeholder names." />
      <section className="bg-white px-5 pb-32 md:px-8">
        <ul className="grid grid-cols-2 gap-px bg-gray-200 md:grid-cols-3 lg:grid-cols-4">
          {clients.map((c) => (
            <li key={c} className="flex aspect-[3/2] items-center justify-center bg-white p-4 text-center text-2xl font-semibold tracking-tight">
              {c}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
