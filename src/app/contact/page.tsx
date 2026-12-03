import type { Metadata } from "next";
import { PageHero } from "@/components/pages/PageHero";
import { ContactForm } from "@/components/pages/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Let's talk. Tell Mevsync about your project.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Let's talk" intro="Tell us what you are building. We reply within two working days." />
      <section className="bg-white px-5 pb-32 md:px-8">
        <div className="grid gap-16 lg:grid-cols-[2fr_1fr]">
          <ContactForm />
          <aside className="space-y-6 text-lg lg:pt-2">
            <div>
              <h2 className="text-sm uppercase text-gray-600">/ Say hello</h2>
              <p className="mt-2">hello@mevsync.example</p>
            </div>
            <div>
              <h2 className="text-sm uppercase text-gray-600">/ Studio</h2>
              <p className="mt-2">Placeholder Street 12<br />Lisbon, Portugal</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
