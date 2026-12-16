import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyDetailView } from "@/components/pages/CaseStudyDetailView";
import { getCaseStudies } from "@/lib/crm/queries";
import { getCaseStudyBody } from "@/lib/crm/case-study-detail";
import { toCaseStudyDetail, toWorkCards } from "@/lib/crm/mappers";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, caseStudySchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

// One page per case study in the CRM; any other slug hits notFound() below.
// (dynamicParams isn't allowed with cacheComponents.)
export async function generateStaticParams() {
  const caseStudies = await getCaseStudies();
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = (await getCaseStudies()).find((s) => s.slug === slug);
  if (!c) return {};
  const client = c.clientName || c.title;
  return buildMetadata({
    title: `${client} | MEVSYNC`,
    description: c.excerpt ?? c.subtitle ?? `A ${c.clientIndustry ?? "project"} MEVSYNC delivered for ${client}.`,
    path: `/impact/${slug}`,
    absolute: true,
    type: "article",
  });
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const caseStudies = await getCaseStudies();
  const crm = caseStudies.find((c) => c.slug === slug);
  if (!crm) notFound();

  const study = toCaseStudyDetail(crm);
  if (!study) notFound();

  // CRM-authored page-builder body (rendered by the isolated case-study module).
  const content = await getCaseStudyBody(slug);

  const more = toWorkCards(
    caseStudies.filter((c) => c.slug !== slug),
    4,
  );

  return (
    <>
      <JsonLd
        data={[
          caseStudySchema(crm),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Impact", path: "/impact" },
            { name: crm.clientName || crm.title, path: `/impact/${slug}` },
          ]),
        ]}
      />
      <CaseStudyDetailView study={study} more={more} content={content} />
    </>
  );
}
