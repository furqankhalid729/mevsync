import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetailView } from "@/components/pages/ServiceDetailView";
import { getService, getServices } from "@/lib/crm/queries";
import { toService, toServiceDetail, toWorkCards } from "@/lib/crm/mappers";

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
  const all = await getServices();
  const index = all.findIndex((s) => s.slug === slug);
  if (index < 0) notFound();

  const crm = all[index];
  const others = all
    .map(toService)
    .filter((s) => s.id !== slug)
    .map((s) => ({ service: s, href: `/services/${s.id}` }));

  return (
    <ServiceDetailView
      service={toService(crm, index)}
      detail={toServiceDetail(crm)}
      work={toWorkCards(crm.relatedCaseStudies ?? [], 4)}
      others={others}
    />
  );
}
