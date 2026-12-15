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
import { generalFaqs, type Faq } from "@/content/pages/faqs";
import { team } from "@/content/pages/team";
import { officesBody, studios, voices } from "@/content/home";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, contactPageSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description: "Let's talk about what's next. Tell MEVSYNC what you want to build, improve or rethink.",
  path: "/contact",
});

/** Ways to reach MEVSYNC directly, from mevsync.com. */
const channels = [
  { title: "Email", lead: "Tell us about your next stage.", body: "Projects, partnerships, questions or a simple hello.", label: "info@mevsync.com", href: "mailto:info@mevsync.com" },
  { title: "WhatsApp", lead: "Prefer to message?", body: "Send a note on WhatsApp and we will pick it up during working hours.", label: "+971 52 266 5920", href: "https://wa.me/971522665920" },
  { title: "Dubai", lead: "Office 210, 27th floor", body: "Exchange Tower, Business Bay, Dubai, UAE." },
  { title: "Islamabad", lead: "Office #2, 1st floor", body: "Pakeeza Market, I-8/4, Islamabad Capital Territory, Pakistan." },
  { title: "Cape Town", lead: "Office 210, Clock Tower", body: "Clock Tower Retail Centre, Portswood Rd, V&A Waterfront, Cape Town, 8001." },
];

// The general questions that matter most before first contact.
const PICKS = [
  "Who is MEVSYNC best suited for?",
  "Do you work with startups and established businesses?",
  "What makes MEVSYNC different from a typical agency?",
  "When is the right time to work with MEVSYNC?",
  "Where does MEVSYNC work?",
];
const contactFaqs: Faq[] = PICKS.map((q) => generalFaqs.items.find((f) => f.q === q)).filter((f) => f !== undefined);

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={[
          contactPageSchema(),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        ]}
      />
      <HeroDisplay
        size="lg"
        data={{
          title: "Let's talk about what's next",
          body: "Tell us what you want to build, improve or rethink, and we'll help you define the next step. Fill out the form below or email info@mevsync.com.",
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
          <PageIntro id="email-heading" title="Prefer to write?" subtitle="Reach us directly." />
          <ul className="mt-16 grid gap-12 sm:grid-cols-2 md:mt-24 lg:grid-cols-5 lg:gap-8">
            {channels.map((b) => (
              <li key={b.title} className="flex flex-col">
                <h3 className="text-heading-sm leading-none font-medium tracking-[-0.03em]">
                  <span className="text-accent-muted">/ </span>
                  {b.title}
                  <span className="text-accent-muted">.</span>
                </h3>
                <p className="mt-4 text-body-xs font-bold">{b.lead}</p>
                <p className="mt-1 max-w-[260px] text-body-xs leading-[1.45] text-white/60">{b.body}</p>
                {b.href ? (
                  <a
                    href={b.href}
                    className="mt-5 self-start border-b-2 border-accent-muted pb-0.5 text-body-xs font-bold transition-colors hover:border-white"
                  >
                    {b.label}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <LeaderVoices title="Voices" subtitle="From the clients we build with." voices={voices} />

      <PeopleGallery
        title="Inspired by people"
        subtitle="The team behind the work"
        locations={studios}
        body={officesBody}
      />
    </>
  );
}
