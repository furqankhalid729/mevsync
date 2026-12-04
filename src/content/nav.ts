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

export const footerHeading = "Start your journey with us";

/** Placeholder studio details: swap before launch. */
export const footerContact: { label: string; lines: string[]; href?: string }[] = [
  { label: "Locations", lines: ["00 Placeholder Street,", "Studio City 00000"] },
  { label: "Call us", lines: ["+00 000 000 0000"], href: "tel:+000000000000" },
  { label: "Contact us", lines: ["hello@example.com"], href: "mailto:hello@example.com" },
  { label: "Open time", lines: ["09.00am - 06.00pm"] },
];

export const footerColumns: { title: string; links: Link[] }[] = [
  {
    title: "Navigation",
    links: [
      { label: "Home", href: "/" },
      { label: "Work", href: "/work" },
      { label: "Services", href: "/services" },
      { label: "Studio", href: "/studio" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Insights", href: "/insights" },
      { label: "FAQs", href: "/faqs" },
      { label: "Testimonials", href: "/testimonials" },
    ],
  },
];

export const footerOffer = {
  title: "Your first project",
  body: "Start with a free discovery workshop on your first project. Placeholder offer.",
};

export type SocialIcon = "youtube" | "x" | "instagram" | "linkedin";

export const socials: (Link & { icon: SocialIcon })[] = [
  { label: "YouTube", href: "#", icon: "youtube" },
  { label: "X", href: "#", icon: "x" },
  { label: "Instagram", href: "#", icon: "instagram" },
  { label: "LinkedIn", href: "#", icon: "linkedin" },
];

export const legalLinks: Link[] = [
  { label: "Terms of Service", href: "#" },
  { label: "Privacy Policy", href: "#" },
];

export const legalLine = "© Copyright 2026 Mevsync. All rights reserved.";
