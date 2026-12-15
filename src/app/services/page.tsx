import type { Metadata } from "next";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { LogoMarquee } from "@/components/sections/LogoMarquee";
import { StatsMarquee } from "@/components/sections/StatsMarquee";
import { WorkGrid } from "@/components/sections/WorkGrid";
import { StatementScene } from "@/components/sections/StatementScene";
import { ServiceCards } from "@/components/pages/ServiceCards";
import { ProgramTiles } from "@/components/pages/ProgramTiles";
import { CtaLink } from "@/components/motion/CtaLink";
import { programs } from "@/content/pages/programs";
import { clients, clientsTitle, stats, statsTitle, workSection } from "@/content/home";
import { getCaseStudies, getServices } from "@/lib/crm/queries";
import { toService, toWorkCards } from "@/lib/crm/mappers";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, servicesCollectionSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Services",
  description:
    "Web design, software, AI and automation, branding, marketing, cloud and eCommerce: one MEVSYNC team for every digital challenge.",
  path: "/services",
});


// Same four programs, in the order the reference grid shows them.
const featuredPrograms = ["foundation", "digital-reset", "global-launch", "investor-readiness"]
  .map((id) => programs.find((p) => p.id === id))
  .filter((p) => p !== undefined);

export default async function ServicesPage() {
  const [crmServices, caseStudies] = await Promise.all([getServices(), getCaseStudies()]);
  const services = crmServices.map(toService);
  const workCards = toWorkCards(caseStudies, 6);

  return (
    <div data-header-theme="dark" className="bg-black text-white">
      <JsonLd
        data={[
          servicesCollectionSchema(crmServices),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
          ]),
        ]}
      />
      {/* Intro + the four services */}
      <section className="content-container pt-40 pb-24 md:pt-52 md:pb-32">
        <div className="mx-auto max-w-[820px] text-center">
          <SectionHeading
            as="h1"
            title="Services"
            subtitle="What we make."
            tone="dark"
            subtitleClassName="text-[#4a4a4a]"
          />
          <p className="text-body-md mx-auto mt-8 max-w-[780px] text-white">
            One partner for every challenge. One roof for every digital possibility. Websites,
            software, AI, brands, marketing, cloud and stores, planned and built by one team around
            your business goals.
          </p>
        </div>

        <div className="mt-20 md:mt-28">
          <ServiceCards services={services} linked={services.map((s) => s.id)} />
        </div>

        <div className="mt-20 flex justify-center md:mt-28">
          <CtaLink href="/contact" size="lg" className="text-white">
            Something in mind? Let&apos;s talk
          </CtaLink>
        </div>
      </section>

      {clients.length ? (
        <LogoMarquee tone="dark" title={clientsTitle} items={clients} />
      ) : null}

      {workCards.length ? (
        <WorkGrid
          title={workSection.title}
          subtitle={workSection.subtitle}
          cards={workCards}
          cta={workSection.cta}
        />
      ) : null}

      <StatsMarquee tone="dark" title={statsTitle} items={stats} />

      {/* Programs */}
      <section aria-labelledby="programs-heading" className="content-container py-24 md:py-32">
        <div id="programs-heading" className="mx-auto max-w-[1120px] text-center">
          <SectionHeading
            title="Programs"
            subtitle="Start with the challenge."
            tone="dark"
            subtitleClassName="text-[#4a4a4a]"
          />
          <p className="text-body-md mx-auto mt-8 max-w-[780px] text-white">
            When the challenge is bigger than one service, our programs bring the right skills
            together around a specific moment of growth or change.
          </p>
        </div>
        <div className="mt-14 md:mt-20">
          <ProgramTiles programs={featuredPrograms} />
        </div>
      </section>

      <StatementScene
        data={{
          eyebrow: "/ How we work",
          title: "Align what matters",
          body: "We bring business, creativity and technology together around one shared goal, working closely with your team so every decision stays focused on it.",
          cta: { label: "How we work", href: "/faqs#about" },
          scene: "flowField",
        }}
      />
    </div>
  );
}
