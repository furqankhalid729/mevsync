import type { Link } from "@/types/content";

export const navItems: Link[] = [
  { label: "Impact", href: "/impact" },
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "Programs", href: "/programs" },
  { label: "Method", href: "/method" },
  { label: "Insights", href: "/insights" },
  { label: "Studio", href: "/studio" },
];

export const navCta: Link = { label: "Let's talk", href: "/contact" };

export const footerColumns: { title: string; links: Link[] }[] = [
  {
    title: "Company",
    links: [
      { label: "Studio", href: "/studio" },
      { label: "Impact", href: "/impact" },
      { label: "Awards", href: "/awards" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Branding", href: "/services#branding" },
      { label: "Digital", href: "/services#digital" },
      { label: "Labs", href: "/services#labs" },
      { label: "Boost", href: "/services#boost" },
    ],
  },
  {
    title: "Programs",
    links: [
      { label: "Foundation", href: "/programs#foundation" },
      { label: "Investor Readiness", href: "/programs#investor-readiness" },
      { label: "Global Launch", href: "/programs#global-launch" },
      { label: "Digital Reset", href: "/programs#digital-reset" },
      { label: "Product Discovery", href: "/programs#product-discovery" },
    ],
  },
  {
    title: "Discover",
    links: [
      { label: "Work", href: "/work" },
      { label: "Method", href: "/method" },
      { label: "Testimonials", href: "/testimonials" },
      { label: "Clients", href: "/clients" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Insights", href: "/insights" },
      { label: "FAQs", href: "/faqs" },
      { label: "Archive", href: "/archive" },
    ],
  },
];

export const socials: Link[] = [
  { label: "Instagram", href: "#" },
  { label: "LinkedIn", href: "#" },
  { label: "X", href: "#" },
  { label: "Behance", href: "#" },
  { label: "YouTube", href: "#" },
];

export const footerTagline =
  "Mevsync is a placeholder studio for ideas, brands and products that are built to last.";

export const legalLine = "© Mevsync. Placeholder content, all rights reserved.";
