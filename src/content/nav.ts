import type { Link } from "@/types/content";

/* Menu and footer: MEVSYNC's own details (from mevsync.com), hard-coded. */

export const navItems: Link[] = [
  { label: "Impact", href: "/impact" },
  { label: "Services", href: "/services" },
  { label: "FAQs", href: "/faqs" },
];

export const navCta: Link = { label: "Let's chat", href: "/contact" };

export const footerHeading = "The right partner at the right moment changes everything";

export const footerContact: { label: string; lines: string[]; href?: string }[] = [
  {
    label: "Offices",
    lines: ["Dubai, UAE", "Islamabad, Pakistan", "Cape Town, South Africa"],
  },
  { label: "WhatsApp", lines: ["+971 52 266 5920"], href: "https://wa.me/971522665920" },
  { label: "Email", lines: ["info@mevsync.com"], href: "mailto:info@mevsync.com" },
  { label: "Working with", lines: ["United States", "UAE · United Kingdom"] },
];

export const footerColumns: { title: string; links: Link[] }[] = [
  {
    title: "Navigation",
    links: [
      { label: "Home", href: "/" },
      { label: "Impact", href: "/impact" },
      { label: "Services", href: "/services" },
      { label: "FAQs", href: "/faqs" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Web Design & Development", href: "/services/website-design" },
      { label: "Software & App Development", href: "/services/software-app-development" },
      { label: "AI & Automation", href: "/services/ai-automation" },
      { label: "Branding & Creative Design", href: "/services/branding" },
      { label: "Digital Marketing & Growth", href: "/services/digital-marketing" },
      { label: "Cloud, Security & Infrastructure", href: "/services/cloud-security" },
      { label: "eCommerce Development", href: "/services/ecommerce" },
    ],
  },
];

export const footerOffer = {
  title: "Book a free call",
  body: "Tell us about your next stage. We reply with a plan, a timeline and who from the team you will work with.",
};

export type SocialIcon = "youtube" | "x" | "instagram" | "linkedin" | "facebook" | "tiktok";

export const socials: (Link & { icon: SocialIcon })[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/mevsync", icon: "linkedin" },
  { label: "Instagram", href: "https://www.instagram.com/mevsync", icon: "instagram" },
  { label: "TikTok", href: "https://www.tiktok.com/@mevsync", icon: "tiktok" },
  { label: "Facebook", href: "https://www.facebook.com/mevsync", icon: "facebook" },
  { label: "YouTube", href: "https://youtube.com/@mevsync", icon: "youtube" },
];

export const legalLinks: Link[] = [
  { label: "Terms of Service", href: "#" },
  { label: "Privacy Policy", href: "#" },
];

export const legalLine = "© MEVSYNC 2026. All rights reserved.";
