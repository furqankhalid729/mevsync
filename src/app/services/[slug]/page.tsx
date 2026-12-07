import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetailView } from "@/components/pages/ServiceDetailView";
import { getCaseStudies, getService, getServices } from "@/lib/crm/queries";
import { toImg, toService, toServiceDetail, toWorkCards } from "@/lib/crm/mappers";
import type { Img } from "@/types/content";

interface Props {
  params: Promise<{ slug: string }>;
}

// One page per service in the CRM; any other slug hits notFound() below.
// (dynamicParams isn't allowed with cacheComponents.)
export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) return {};
  return {
    title: { absolute: s.seo?.metaTitle ?? `${s.title} | MEVSYNC` },
    description: s.seo?.metaDescription ?? s.shortDescription ?? undefined,
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const [all, caseStudies] = await Promise.all([getServices(), getCaseStudies()]);
  const index = all.findIndex((s) => s.slug === slug);
  if (index < 0) notFound();

  const crm = all[index];
  const others = all
    .map(toService)
    .filter((s) => s.id !== slug)
    .map((s) => ({ service: s, href: `/services/${s.id}` }));

  // Project images for the scrolling rows when this service has few linked projects.
  const gallery = caseStudies
    .flatMap((c) => [c.coverImage, ...(c.gallery ?? [])])
    .map((m) => toImg(m))
    .filter((i): i is Img => i !== null);

  return (
    <ServiceDetailView
      service={toService(crm, index)}
      detail={toServiceDetail(crm, index, gallery)}
      work={toWorkCards(crm.relatedCaseStudies ?? [], 4)}
      others={others}
    />
  );
}
