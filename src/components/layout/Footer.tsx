import Link from "next/link";
import {
  footerColumns,
  footerContact,
  footerHeading,
  footerOffer,
  legalLine,
  legalLinks,
  socials,
  type SocialIcon,
} from "@/content/nav";
import { RollingLink } from "@/components/motion/RollingLink";
import { NewsletterForm } from "./NewsletterForm";

/** Simple generic glyphs, drawn on a 24px grid. */
function Icon({ name }: { name: SocialIcon }) {
  const common = { "aria-hidden": true, viewBox: "0 0 24 24", className: "size-4" } as const;
  switch (name) {
    case "youtube":
      return (
        <svg {...common} fill="currentColor">
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
        </svg>
      );
    case "x":
      return (
        <svg {...common} fill="currentColor">
          <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
        </svg>
      );
    case "facebook":
      return (
        <svg {...common} fill="currentColor">
          <path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg {...common} fill="currentColor">
          <path d="M16.6 3c.3 2.3 1.7 3.8 4 4v3a7 7 0 0 1-4-1.3v6.2A5.9 5.9 0 1 1 10.7 9v3.1a2.8 2.8 0 1 0 2.8 2.8V3h3.1Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common} fill="currentColor">
          <path d="M4 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM2.3 9h3.4v11.5H2.3V9Zm5.6 0h3.3v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.4v6.4h-3.4v-5.7c0-1.4 0-3.1-1.9-3.1s-2.2 1.5-2.2 3v5.8H7.9V9Z" />
        </svg>
      );
  }
}

const label = "text-caption leading-none tracking-[-0.01em] text-white/45 uppercase";

export function Footer() {
  return (
    <footer data-header-theme="dark" className="bg-[#0c1a14] text-white">
      <div className="content-container pt-24 pb-10 md:pt-28">
        {/* Heading + socials | contact details */}
        <div className="grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
          <div>
            <h2 className="max-w-[640px] text-heading-lg text-balance">
              {footerHeading}
              <span className="text-accent">.</span>
            </h2>
            <ul className="mt-10 flex gap-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    aria-label={s.label}
                    className="grid size-12 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-accent hover:bg-accent hover:text-black"
                  >
                    <Icon name={s.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <dl className="grid grid-cols-2 gap-x-8 gap-y-12 self-start lg:pt-3">
            {footerContact.map((c) => (
              <div key={c.label} className="flex flex-col gap-4">
                <dt className={label}>{c.label}</dt>
                <dd className="text-body-xs leading-[1.45]">
                  {c.href ? (
                    <a href={c.href} className="transition-colors hover:text-accent">
                      {c.lines.join(" ")}
                    </a>
                  ) : (
                    c.lines.map((l) => <span key={l} className="block">{l}</span>)
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <hr className="mt-16 border-white/10 md:mt-14" />

        {/* Links | offer | newsletter */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-14 lg:grid-cols-4">
          {footerColumns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="flex flex-col gap-5">
              <h3 className={label}>{col.title}</h3>
              <ul className="flex flex-col gap-2.5 text-body-xs">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <RollingLink href={l.href}>{l.label}</RollingLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="col-span-2 flex flex-col gap-5 sm:col-span-1">
            <h3 className={label}>{footerOffer.title}</h3>
            <p className="max-w-[240px] text-body-xs leading-[1.45]">{footerOffer.body}</p>
          </div>
          <div className="col-span-2 flex flex-col gap-5 sm:col-span-1">
            <h3 className={label}>Subscribe for updates</h3>
            <NewsletterForm />
          </div>
        </div>

        <hr className="border-white/10" />

        {/* Legal row */}
        <div className="flex flex-col gap-4 pt-8 text-body-xs sm:flex-row sm:items-center sm:justify-between">
          <Link href={legalLinks[0].href} className="transition-colors hover:text-accent sm:order-1">
            {legalLinks[0].label}
          </Link>
          <p className="text-white/80 sm:order-2">{legalLine}</p>
          <Link href={legalLinks[1].href} className="transition-colors hover:text-accent sm:order-3">
            {legalLinks[1].label}
          </Link>
        </div>
      </div>
    </footer>
  );
}
