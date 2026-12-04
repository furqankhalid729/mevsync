import type { Metadata } from "next";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { LogoMarquee } from "@/components/sections/LogoMarquee";
import { AwardsMarquee } from "@/components/sections/AwardsMarquee";
import { WorkGrid } from "@/components/sections/WorkGrid";
import { StatementScene } from "@/components/sections/StatementScene";
import { LeaderVoices } from "@/components/sections/LeaderVoices";
import { PeopleGallery } from "@/components/sections/PeopleGallery";
import { ImpactHero } from "@/components/pages/ImpactHero";
import { ImpactStatCards } from "@/components/pages/ImpactStatCards";
import { TeamCarousel } from "@/components/pages/TeamCarousel";
import { CtaLink } from "@/components/motion/CtaLink";
import { home, studios, voices } from "@/content/home";
import { impactCards } from "@/content/pages/impact";
import { team } from "@/content/pages/team";
import { caseStudies } from "@/content/pages/work";
import type { MarqueeItem, WorkCard } from "@/types/content";

export const metadata: Metadata = {
  title: "Impact",
  description: "The results Mevsync delivers with ambitious brands: projects, outcomes and the people behind them.",
};

const workCards: WorkCard[] = caseStudies.slice(0, 8).map((c) => ({
  slug: c.slug,
  tag: c.tag,
  client: c.client,
  industry: c.industry,
  summary: c.oneLiner,
  image: c.cover,
}));

// Reuse the homepage award list so both pages stay in step.
const awards: MarqueeItem[] =
  home.slices.flatMap((s) => (s.type === "marquee" && s.variant === "awards" ? s.items : []));

/** Regular-weight "Title. subtitle" heading with a centred intro, as on the services page. */
function Intro({ id, title, subtitle, children }: { id: string; title: string; subtitle?: string; children: string }) {
  return (
    <div id={id} className="mx-auto max-w-[1120px] text-center">
      <SectionHeading
        title={title}
        subtitle={subtitle}
        tone="dark"
        className="text-[clamp(2.75rem,6.4vw,6.75rem)]! leading-[0.92]! font-normal! tracking-[-0.05em]"
        subtitleClassName="text-[#4a4a4a]"
      />
      <p className="text-body-md mx-auto mt-8 max-w-[640px] text-white">{children}</p>
    </div>
  );
}

export default function ImpactPage() {
  return (
    <div className="bg-black text-white">
      <ImpactHero />

      <div data-header-theme="dark" className="bg-black py-10">
        <LogoMarquee
          tone="dark"
          title="The ambitious brands we help move forward."
          items={caseStudies.map((c) => ({ label: c.client, href: `/work/${c.slug}` }))}
        />
      </div>

      <section
        id="results"
        data-header-theme="dark"
        aria-labelledby="results-heading"
        className="content-container scroll-mt-24 py-24 md:py-32"
      >
        <Intro id="results-heading" title="Measure what matters">
          Every project has its own objective, from growth and reach to speed and scale. We measure
          the work against the outcomes that matter.
        </Intro>
        <div className="mt-14 md:mt-20">
          <ImpactStatCards stats={impactCards} />
        </div>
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
        <AwardsMarquee title="Recognised by the industry. 20+ awards and counting." items={awards} />
      </div>

      <WorkGrid
        title="Impact"
        subtitle="Project by project."
        intro="Every project starts with a different challenge. See how we approached each one and what we achieved alongside each team."
        cards={workCards}
        cta={{ label: "View all work", href: "/work" }}
      />

      <section data-header-theme="dark" aria-labelledby="people-team-heading" className="bg-black py-24 md:py-32">
        <div className="content-container">
          <Intro id="people-team-heading" title="People" subtitle="The team behind the work.">
            Different perspectives, one shared way of working. Meet some of the people behind our
            projects.
          </Intro>
        </div>
        <div className="mt-14 md:mt-20">
          <TeamCarousel people={team} />
        </div>
        <div className="mt-14 flex justify-center md:mt-20">
          <CtaLink href="/studio" size="lg" className="text-white">
            Discover the entire team
          </CtaLink>
        </div>
      </section>

      <LeaderVoices title="Voices" subtitle="From ambitious leaders." voices={voices} />

      <PeopleGallery
        title="Inspired by people"
        subtitle="The humans behind the work"
        locations={studios}
        body="Over the years, the people we have met and the projects we have shared have shaped our studio. We keep learning, swapping ideas and finding new ways to work. Placeholder copy."
        cta={{ label: "Explore the studio", href: "/studio" }}
      />
    </div>
  );
}
