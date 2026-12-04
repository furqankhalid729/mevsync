import type { Metadata } from "next";
import { HeroDisplay } from "@/components/sections/HeroDisplay";
import { StatementScene } from "@/components/sections/StatementScene";
import { LeaderVoices } from "@/components/sections/LeaderVoices";
import { PeopleGallery } from "@/components/sections/PeopleGallery";
import { ContactForm } from "@/components/pages/ContactForm";
import { PageIntro } from "@/components/pages/PageIntro";
import { TeamCarousel } from "@/components/pages/TeamCarousel";
import { FaqList } from "@/components/pages/FaqList";
import { CtaLink } from "@/components/motion/CtaLink";
import { faqGroups, type Faq } from "@/content/pages/faqs";
import { team } from "@/content/pages/team";
import { studios, voices } from "@/content/home";

export const metadata: Metadata = {
  title: "Contact",
  description: "Let's talk about what's next. Tell Mevsync what you want to build, improve or rethink.",
};

/** Placeholder inboxes: swap for real addresses before launch. */
const inboxes = [
  { title: "Hi", lead: "Always open to a conversation.", body: "Questions, ideas, feedback or a simple hello. We're always happy to hear from you.", email: "hello@example.com" },
  { title: "Business", lead: "Let's explore your next project.", body: "Tell us what you're building and where you need support: projects, partnerships and new opportunities.", email: "business@example.com" },
  { title: "Careers", lead: "We'd like to meet you.", body: "We're always interested in curious, collaborative people. Share your portfolio or tell us about your work.", email: "careers@example.com" },
  { title: "Press", lead: "Stories worth sharing.", body: "Get in touch about interviews, talks and events, or to learn more about the studio and its work.", email: "press@example.com" },
];

// A handful of the FAQ page's questions that matter most before first contact.
const PICKS = [
  "What if we are not sure what we need?",
  "Are we the right partner for your company?",
  "How do we get started?",
  "How involved is the senior team?",
  "Why work with Mevsync?",
];
const all = faqGroups.flatMap((g) => g.items);
const contactFaqs: Faq[] = PICKS.map((q) => all.find((f) => f.q === q)).filter((f) => f !== undefined);

export default function ContactPage() {
  return (
    <>
      <HeroDisplay
        size="lg"
        data={{
          title: "Let's talk about what's next",
          body: "Tell us what you want to build, improve or rethink, and we'll help you define the next step. Fill out the form below or email hello@example.com.",
          scene: "heroGrid",
        }}
      />

      <section aria-label="Enquiry form" className="bg-white pt-16 pb-28 text-black md:pt-24 md:pb-36">
        <div className="content-container">
          <ContactForm />
        </div>
      </section>

      <section
        data-header-theme="dark"
        aria-labelledby="contact-people-heading"
        className="bg-black py-24 text-white md:py-32"
      >
        <div className="content-container">
          <PageIntro id="contact-people-heading" title="People" subtitle="You'll hear from one of us." />
        </div>
        <div className="mt-14 md:mt-20">
          <TeamCarousel people={team} />
        </div>
        <div className="mt-14 flex justify-center md:mt-20">
          <CtaLink href="/studio" size="lg" className="text-white">
            Meet the team
          </CtaLink>
        </div>
      </section>

      <StatementScene
        data={{
          title: "Good to know",
          body: "No two projects are the same: different ambitions, different constraints, different ways forward. Many conversations still start with similar questions, so here are a few answers that may help.",
          scene: "flowField",
        }}
      />

      <section data-header-theme="dark" className="bg-black pb-24 text-white md:pb-32">
        <div className="content-container">
          <div className="mx-auto max-w-[620px]">
            <FaqList
              tone="dark"
              numbered={false}
              groups={[{ id: "contact-faqs", title: "Frequently asked questions", items: contactFaqs }]}
            />
          </div>
          <div className="mt-12 flex justify-center md:mt-16">
            <CtaLink href="/faqs" className="text-white">
              View all FAQs
            </CtaLink>
          </div>
        </div>
      </section>

      <section
        data-header-theme="dark"
        aria-labelledby="email-heading"
        className="bg-black pt-12 pb-28 text-white md:pt-20 md:pb-36"
      >
        <div className="content-container">
          <PageIntro id="email-heading" title="Prefer email?" subtitle="Write to us directly." />
          <ul className="mt-16 grid gap-12 sm:grid-cols-2 md:mt-24 lg:grid-cols-4 lg:gap-8">
            {inboxes.map((b) => (
              <li key={b.title} className="flex flex-col">
                <h3 className="text-[20px] leading-none font-medium tracking-[-0.03em]">
                  <span className="text-accent-muted">/ </span>
                  {b.title}
                  <span className="text-accent-muted">.</span>
                </h3>
                <p className="mt-4 text-[13px] font-bold">{b.lead}</p>
                <p className="mt-1 max-w-[260px] text-[13px] leading-[1.45] text-white/60">{b.body}</p>
                <a
                  href={`mailto:${b.email}`}
                  className="mt-5 self-start border-b-2 border-accent-muted pb-0.5 text-[15px] font-bold transition-colors hover:border-white"
                >
                  {b.email}
                </a>
              </li>
            ))}
          </ul>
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
    </>
  );
}
