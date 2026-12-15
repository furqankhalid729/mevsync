import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetailView } from "@/components/pages/ServiceDetailView";
import { getCaseStudies, getService, getServices } from "@/lib/crm/queries";
import { toImg, toService, toServiceDetail, toWorkCards } from "@/lib/crm/mappers";
import type { Img } from "@/types/content";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, serviceSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

// The seven MEVSYNC services, used only when the CRM can't be reached at
// build time (Cache Components refuses an empty list and fails the build).
const FALLBACK_SLUGS = [
  "website-design",
  "software-app-development",
  "ai-automation",
  "branding",
  "digital-marketing",
  "cloud-security",
  "ecommerce",
];

// One page per service in the CRM; any other slug hits notFound() below.
// (dynamicParams isn't allowed with cacheComponents.)
export async function generateStaticParams() {
  const services = await getServices();
  if (services.length === 0) {
    console.warn(
      "[services] CRM returned no services at build time: check NEXT_PUBLIC_STRAPI_URL and STRAPI_API_TOKEN. Using the default service list.",
    );
    return FALLBACK_SLUGS.map((slug) => ({ slug }));
  }
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) return {};
  return buildMetadata({
    title: s.seo?.metaTitle ?? `${s.title} | MEVSYNC`,
    description:
      s.seo?.metaDescription ??
      s.shortDescription ??
      `${s.title} by MEVSYNC — planned and built around your business goals.`,
    path: `/services/${slug}`,
    absolute: true,
  });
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
    <>
      <JsonLd
        data={[
          serviceSchema(crm),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: crm.title, path: `/services/${slug}` },
          ]),
        ]}
      />
      <ServiceDetailView
        service={toService(crm, index)}
        detail={toServiceDetail(crm, index, gallery)}
        work={toWorkCards(crm.relatedCaseStudies ?? [], 4)}
        others={others}
      />
    </>
  );
}
