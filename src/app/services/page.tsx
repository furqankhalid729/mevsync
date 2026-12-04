import type { Metadata } from "next";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { LogoMarquee } from "@/components/sections/LogoMarquee";
import { StatsMarquee } from "@/components/sections/StatsMarquee";
import { WorkGrid } from "@/components/sections/WorkGrid";
import { StatementScene } from "@/components/sections/StatementScene";
import { ServiceCards } from "@/components/pages/ServiceCards";
import { ProgramTiles } from "@/components/pages/ProgramTiles";
import { CtaLink } from "@/components/motion/CtaLink";
import { services } from "@/content/pages/services";
import { programs } from "@/content/pages/programs";
import { caseStudies } from "@/content/pages/work";
import type { WorkCard } from "@/types/content";

export const metadata: Metadata = {
  title: "Services",
  description: "Branding, Digital, Labs and Boost: how Mevsync builds brands, digital experiences and content.",
};

const workCards: WorkCard[] = caseStudies.slice(0, 8).map((c) => ({
  slug: c.slug,
  tag: c.tag,
  client: c.client,
  industry: c.industry,
  summary: c.oneLiner,
  image: c.cover,
}));

const stats = [
  { value: "40%", label: "Faster delivery" },
  { value: "35%+", label: "Better retention" },
  { value: "Weeks,", label: "Not months" },
  { value: "1,000+", label: "Deliverables per year" },
  { value: "3x", label: "Longer user sessions" },
  { value: "20+", label: "Awards" },
];

// Same four programs, in the order the reference grid shows them.
const featuredPrograms = ["foundation", "digital-reset", "global-launch", "investor-readiness"]
  .map((id) => programs.find((p) => p.id === id))
  .filter((p) => p !== undefined);

export default function ServicesPage() {
  return (
    <div data-header-theme="dark" className="bg-black text-white">
      {/* Intro + the four services */}
      <section className="content-container pt-40 pb-24 md:pt-52 md:pb-32">
        <div className="mx-auto max-w-[820px] text-center">
          <SectionHeading
            as="h1"
            title="Services"
            subtitle="What we make."
            tone="dark"
            className="text-[clamp(2.75rem,6.4vw,6.75rem)]! leading-[0.92]! font-normal! tracking-[-0.05em]"
            subtitleClassName="text-[#4a4a4a]"
          />
          <p className="text-body-md mx-auto mt-8 max-w-[780px] text-white">
            We build brands, digital experiences and content, then keep improving them with you.
            Each service brings strategy, design and technology together around a clear need, from a
            focused project to a long-term partnership.
          </p>
        </div>

        <div className="mt-20 md:mt-28">
          <ServiceCards services={services} />
        </div>

        <div className="mt-20 flex justify-center md:mt-28">
          <CtaLink href="/contact" size="lg" className="text-white">
            Have something in mind? Let&apos;s talk
          </CtaLink>
        </div>
      </section>

      <LogoMarquee
        tone="dark"
        title="The ambitious brands we help move forward."
        items={caseStudies.map((c) => ({ label: c.client, href: `/work/${c.slug}` }))}
      />

      <WorkGrid
        title="Work"
        subtitle="What we build."
        intro="Brands, digital experiences and content made to solve different business challenges."
        cards={workCards}
        cta={{ label: "View all work", href: "/work" }}
        columns={4}
      />

      <StatsMarquee tone="dark" title="The difference our work makes where it matters." items={stats} />

      {/* Programs */}
      <section aria-labelledby="programs-heading" className="content-container py-24 md:py-32">
        <div id="programs-heading" className="mx-auto max-w-[1120px] text-center">
          <SectionHeading
            title="Programs"
            subtitle="Start with the challenge."
            tone="dark"
            className="text-[clamp(2.75rem,6.4vw,6.75rem)]! leading-[0.92]! font-normal! tracking-[-0.05em]"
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
        <div className="mt-12 flex justify-center md:mt-20">
          <CtaLink href="/programs" size="lg" className="text-white">
            View all programs
          </CtaLink>
        </div>
      </section>

      <StatementScene
        data={{
          eyebrow: "/ How we work",
          title: "Align what matters",
          body: "We bring business, creativity and technology together around one shared goal, working closely with your team so every decision stays focused on it.",
          cta: { label: "Discover our method", href: "/method" },
          scene: "flowField",
        }}
      />
    </div>
  );
}
