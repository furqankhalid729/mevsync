import type { Metadata } from "next";
import { PageHero } from "@/components/pages/PageHero";
import { ServicesAccordion } from "@/components/pages/ServicesAccordion";
import { CtaLink } from "@/components/motion/CtaLink";

export const metadata: Metadata = {
  title: "Services",
  description: "Branding, Digital, Labs and Boost: how Mevsync partners with ambitious teams.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        tone="dark"
        eyebrow="Services"
        title="Four ways to work with us"
        intro="Pick one, or combine them. Every engagement is run by the same senior team."
      />
      <section className="bg-black px-5 pb-32 text-white md:px-8" data-header-theme="dark">
        <ServicesAccordion />
        <CtaLink href="/contact" className="mt-14">Start a project</CtaLink>
      </section>
    </>
  );
}
