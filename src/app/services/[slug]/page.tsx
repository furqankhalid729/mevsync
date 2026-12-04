import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetailView } from "@/components/pages/ServiceDetailView";
import { getServiceDetail, serviceDetails } from "@/content/pages/serviceDetails";
import { services } from "@/content/pages/services";
import { caseStudies } from "@/content/pages/work";

interface Props {
  params: Promise<{ slug: string }>;
}

// Pages are pre-rendered for services with written content; any other slug
// hits notFound() below. (dynamicParams isn't allowed with cacheComponents.)
export function generateStaticParams() {
  return serviceDetails.map((d) => ({ slug: d.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((s) => s.id === slug);
  const detail = getServiceDetail(slug);
  if (!service || !detail) return {};
  return { title: `${service.title}: ${detail.kicker}`, description: detail.approach.body };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = services.find((s) => s.id === slug);
  const detail = getServiceDetail(slug);
  if (!service || !detail) notFound();

  const work = caseStudies.filter((c) => c.tag.includes(detail.workTag)).slice(0, 4);
  const others = services
    .filter((s) => s.id !== slug)
    .map((s) => ({ service: s, href: getServiceDetail(s.id) ? `/services/${s.id}` : `/services#${s.id}` }));

  return <ServiceDetailView service={service} detail={detail} work={work} others={others} />;
}
