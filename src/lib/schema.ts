/*
 * JSON-LD (schema.org) builders. The root layout renders the site-wide
 * Organization + WebSite once; each page adds its own type and references the
 * Organization by @id, so crawlers stitch the graph together across the page.
 */
import { socials } from "@/content/nav";
import type { FaqGroup } from "@/content/pages/faqs";
import { mediaUrl } from "./crm/client";
import type { CrmCaseStudy, CrmService } from "./crm/types";
import { SITE_URL } from "./site";

type Json = Record<string, unknown>;

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const EMAIL = "info@mevsync.com";
const PHONE = "+971 52 266 5920";
const DESCRIPTION =
  "MEVSYNC builds websites, software, AI, brands, and stores for companies in the United States, the UAE, and the United Kingdom.";

// The three studios, as postal addresses (matches the contact page).
const ADDRESSES: Json[] = [
  {
    "@type": "PostalAddress",
    streetAddress: "Office 210, 27th floor, Exchange Tower, Business Bay",
    addressLocality: "Dubai",
    addressCountry: "AE",
  },
  {
    "@type": "PostalAddress",
    streetAddress: "Office #2, 1st floor, Pakeeza Market, I-8/4",
    addressLocality: "Islamabad",
    addressCountry: "PK",
  },
  {
    "@type": "PostalAddress",
    streetAddress: "Office 210, Clock Tower Retail Centre, Portswood Rd, V&A Waterfront",
    addressLocality: "Cape Town",
    postalCode: "8001",
    addressCountry: "ZA",
  },
];

const AREA_SERVED: Json[] = [
  { "@type": "Country", name: "United States" },
  { "@type": "Country", name: "United Arab Emirates" },
  { "@type": "Country", name: "United Kingdom" },
];

/** The Organization node (no @context — it lives inside the site @graph). */
function organizationNode(): Json {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "MEVSYNC",
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/favicon.jpg` },
    description: DESCRIPTION,
    email: EMAIL,
    telephone: PHONE,
    address: ADDRESSES,
    areaServed: AREA_SERVED,
    sameAs: socials.map((s) => s.href),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: EMAIL,
        telephone: PHONE,
        areaServed: ["US", "AE", "GB"],
        availableLanguage: ["en"],
      },
    ],
  };
}

function websiteNode(): Json {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: "MEVSYNC",
    description: DESCRIPTION,
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
  };
}

/** Site-wide Organization + WebSite, rendered once in the root layout. */
export function siteSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationNode(), websiteNode()],
  };
}

/** Breadcrumb trail; paths are site-root-relative (e.g. "/services"). */
export function breadcrumbSchema(trail: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: `${SITE_URL}${t.path}`,
    })),
  };
}

/** /contact — a ContactPage about the organization. */
export function contactPageSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${SITE_URL}/contact#page`,
    url: `${SITE_URL}/contact`,
    name: "Contact MEVSYNC",
    description: "Tell MEVSYNC what you want to build, improve or rethink.",
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
  };
}

/** /faqs — a FAQPage listing every question and answer on the page. */
export function faqPageSchema(groups: FaqGroup[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/faqs#page`,
    url: `${SITE_URL}/faqs`,
    name: "FAQs",
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: groups.flatMap((g) =>
      g.items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a.join("\n\n") },
      })),
    ),
  };
}

/** /services — a CollectionPage whose main entity lists the services. */
export function servicesCollectionSchema(services: CrmService[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/services#page`,
    url: `${SITE_URL}/services`,
    name: "Services",
    description:
      "Web design, software, AI and automation, branding, marketing, cloud and eCommerce from one MEVSYNC team.",
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: services.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: s.title,
        url: `${SITE_URL}/services/${s.slug}`,
      })),
    },
  };
}

/** /services/[slug] — a Service provided by the organization. */
export function serviceSchema(s: CrmService): Json {
  const image = s.heroImage?.url ? mediaUrl(s.heroImage.url) : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}/services/${s.slug}#service`,
    name: s.title,
    serviceType: s.title,
    url: `${SITE_URL}/services/${s.slug}`,
    description: s.seo?.metaDescription ?? s.shortDescription ?? DESCRIPTION,
    ...(image ? { image } : {}),
    provider: { "@id": ORG_ID },
    areaServed: AREA_SERVED,
  };
}

/** /impact — a CollectionPage whose main entity lists the case studies. */
export function impactCollectionSchema(studies: CrmCaseStudy[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/impact#page`,
    url: `${SITE_URL}/impact`,
    name: "Impact",
    description: "Projects, outcomes and the people behind the work MEVSYNC delivers with ambitious brands.",
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: studies.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.clientName || c.title,
        url: `${SITE_URL}/impact/${c.slug}`,
      })),
    },
  };
}

/** /impact/[slug] — a case study as a CreativeWork created by the organization. */
export function caseStudySchema(c: CrmCaseStudy): Json {
  const image = c.coverImage?.url ? mediaUrl(c.coverImage.url) : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${SITE_URL}/impact/${c.slug}#project`,
    name: c.title,
    headline: c.title,
    url: `${SITE_URL}/impact/${c.slug}`,
    description: c.excerpt ?? c.subtitle ?? DESCRIPTION,
    ...(image ? { image } : {}),
    ...(c.projectYear ? { dateCreated: String(c.projectYear) } : {}),
    ...(c.clientIndustry ? { about: c.clientIndustry } : {}),
    ...(c.categories?.length ? { keywords: c.categories.map((cat) => cat.name).join(", ") } : {}),
    creator: { "@id": ORG_ID },
    isPartOf: { "@id": WEBSITE_ID },
  };
}
