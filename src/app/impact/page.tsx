import type { Metadata } from "next";
import { LogoMarquee } from "@/components/sections/LogoMarquee";
import { AwardsMarquee } from "@/components/sections/AwardsMarquee";
import { WorkGrid } from "@/components/sections/WorkGrid";
import { StatementScene } from "@/components/sections/StatementScene";
import { LeaderVoices } from "@/components/sections/LeaderVoices";
import { PeopleGallery } from "@/components/sections/PeopleGallery";
import { ImpactHero } from "@/components/pages/ImpactHero";
import { PageIntro } from "@/components/pages/PageIntro";
import { ImpactStatCards } from "@/components/pages/ImpactStatCards";
import { ProcessSteps } from "@/components/pages/ProcessSteps";
import { TeamCarousel } from "@/components/pages/TeamCarousel";
import { CtaLink } from "@/components/motion/CtaLink";
import { awards, awardsTitle, clients, clientsTitle, officesBody, studios, voices } from "@/content/home";
import { impactCards } from "@/content/pages/impact";
import { processSteps } from "@/content/pages/process";
import { team } from "@/content/pages/team";
import { getCaseStudies } from "@/lib/crm/queries";
import { toWorkCards } from "@/lib/crm/mappers";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, impactCollectionSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Impact",
  description: "The results MEVSYNC delivers with ambitious brands: projects, outcomes and the people behind them.",
  path: "/impact",
});

export default async function ImpactPage() {
  const caseStudies = await getCaseStudies();
  const workCards = toWorkCards(caseStudies, 8);

  return (
    <div className="bg-black text-white">
      <JsonLd
        data={[
          impactCollectionSchema(caseStudies),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Impact", path: "/impact" },
          ]),
        ]}
      />
      <ImpactHero />

      <div data-header-theme="dark" className="bg-black py-10">
        <LogoMarquee
          tone="dark"
          title={clientsTitle}
          items={clients}
        />
      </div>

      <section
        id="results"
        data-header-theme="dark"
        aria-labelledby="results-heading"
        className="content-container scroll-mt-24 py-24 md:py-32"
      >
        <PageIntro id="results-heading" title="Measure what matters">
          Every project has its own objective, from growth and reach to speed and scale. We measure
          the work against the outcomes that matter.
        </PageIntro>
        <div className="mt-14 md:mt-20">
          <ImpactStatCards stats={impactCards} />
        </div>
      </section>

      <section
        data-header-theme="dark"
        aria-labelledby="process-heading"
        className="content-container py-24 md:py-32"
      >
        <PageIntro id="process-heading" title="Process" subtitle="How we work.">
          Every project moves through the same seven steps, from the first conversation to the growth
          that follows launch.
        </PageIntro>
        <ProcessSteps steps={processSteps} />
      </section>

      <StatementScene
        data={{
          title: "Ready to go further",
          body: "Tell us what you want to change. We will work with your team to define the objective, then bring business, creativity and technology together around it.",
          cta: { label: "Let's talk", href: "/contact" },
          scene: "flowField",
        }}
      />

      <div data-header-theme="dark" className="bg-black py-10">
        <AwardsMarquee title={awardsTitle} items={awards} />
      </div>

      <WorkGrid
        title="Impact"
        subtitle="Project by project."
        intro="Every project starts with a different challenge. See how we approached each one and what we achieved alongside each team."
        cards={workCards}
      />

      <section data-header-theme="dark" aria-labelledby="people-team-heading" className="bg-black py-24 md:py-32">
        <div className="content-container">
          <PageIntro id="people-team-heading" title="People" subtitle="The team behind the work.">
            Different perspectives, one shared way of working. Meet some of the people behind our
            projects.
          </PageIntro>
        </div>
        <div className="mt-14 md:mt-20">
          <TeamCarousel people={team} />
        </div>
        <div className="mt-14 flex justify-center md:mt-20">
          <CtaLink href="/contact" size="lg" className="text-white">
            Talk to the team
          </CtaLink>
        </div>
      </section>

      <LeaderVoices title="Voices" subtitle="From the clients we build with." voices={voices} />

      <PeopleGallery
        title="Inspired by people"
        subtitle="The humans behind the work"
        locations={studios}
        body={officesBody}
        cta={{ label: "Let's talk", href: "/contact" }}
      />
    </div>
  );
}
