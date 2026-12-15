import type { Metadata } from "next";
import { PageIntro } from "@/components/pages/PageIntro";
import { FaqList } from "@/components/pages/FaqList";
import { TeamCarousel } from "@/components/pages/TeamCarousel";
import { StatementScene } from "@/components/sections/StatementScene";
import { CtaLink } from "@/components/motion/CtaLink";
import { generalFaqs } from "@/content/pages/faqs";
import { getServices } from "@/lib/crm/queries";
import { toFaqGroups } from "@/lib/crm/mappers";
import { team } from "@/content/pages/team";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, faqPageSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "FAQs",
  description:
    "Answers to common questions about MEVSYNC and each of its services: web design, software, AI, branding, marketing, cloud and eCommerce.",
  path: "/faqs",
});

export default async function FaqsPage() {
  // General questions first, then one group per service from the CRM.
  const groups = [generalFaqs, ...toFaqGroups(await getServices())];

  return (
    <>
      <JsonLd
        data={[
          faqPageSchema(groups),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "FAQs", path: "/faqs" },
          ]),
        ]}
      />
      {/* Light part: intro + grouped questions */}
      <div className="bg-white pt-40 pb-24 text-black md:pt-52 md:pb-32">
        <div className="content-container">
          <PageIntro as="h1" tone="light" title="FAQs" subtitle="Good to know.">
            Short answers about how MEVSYNC works, then the questions we hear most about each
            service. If you need to know more, we are here to help.
          </PageIntro>

          <div className="mx-auto mt-24 max-w-[620px] md:mt-32">
            <FaqList groups={groups} />
          </div>

          <div className="mt-20 flex justify-center md:mt-28">
            <CtaLink href="/contact" size="lg">
              Questions? Let&apos;s talk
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
