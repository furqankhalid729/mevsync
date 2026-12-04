import type { Metadata } from "next";
import { PageIntro } from "@/components/pages/PageIntro";
import { FaqList } from "@/components/pages/FaqList";
import { TeamCarousel } from "@/components/pages/TeamCarousel";
import { StatementScene } from "@/components/sections/StatementScene";
import { CtaLink } from "@/components/motion/CtaLink";
import { faqGroups } from "@/content/pages/faqs";
import { team } from "@/content/pages/team";

export const metadata: Metadata = {
  title: "FAQs",
  description:
    "Answers to common questions about Mevsync's services, programs, process, investment and what happens after launch.",
};

export default function FaqsPage() {
  return (
    <>
      {/* Light part: intro + grouped questions */}
      <div className="bg-white pt-40 pb-24 text-black md:pt-52 md:pb-32">
        <div className="content-container">
          <PageIntro as="h1" tone="light" title="FAQs" subtitle="Good to know.">
            Practical answers to common questions about our services, programs, process, investment
            and what happens after launch. If you need to know more, we are here to help.
          </PageIntro>

          <div className="mx-auto mt-24 max-w-[620px] md:mt-32">
            <FaqList groups={faqGroups} />
          </div>

          <div className="mt-20 flex justify-center md:mt-28">
            <CtaLink href="/contact" size="lg">
              Still have questions? Let&apos;s talk
            </CtaLink>
          </div>
        </div>
      </div>

      {/* People */}
      <section
        data-header-theme="dark"
        aria-labelledby="faq-people-heading"
        className="bg-black py-24 text-white md:py-32"
      >
        <div className="content-container">
          <PageIntro id="faq-people-heading" title="People" subtitle="You'll hear from one of us.">
            If you still have questions, get in touch. Someone from our team will help you define the
            next step.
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

      <StatementScene
        data={{
          title: "Empower brands",
          body: "We build the strategies, identities and digital experiences brands need to move forward with confidence.",
          cta: { label: "See our impact", href: "/impact" },
          scene: "pointSphere",
        }}
      />
    </>
  );
}
