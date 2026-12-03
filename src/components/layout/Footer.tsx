import { footerColumns, footerTagline, legalLine, socials } from "@/content/nav";
import { RollingLink } from "@/components/motion/RollingLink";
import { Logo } from "./Logo";
import { FooterColumn } from "./FooterColumn";
import { NewsletterForm } from "./NewsletterForm";

export function Footer() {
  return (
    <footer
      data-header-theme="dark"
      className="bg-black px-5 pb-8 pt-24 text-white md:px-8"
    >
      <div className="mx-auto max-w-[1800px]">
        <div className="grid gap-12 footer:grid-cols-2">
          <div className="space-y-8">
            <Logo className="text-4xl" />
            <p className="max-w-md text-lg text-gray-300">{footerTagline}</p>
            <NewsletterForm />
          </div>
          <div className="grid footer:grid-cols-5 footer:gap-6">
            {footerColumns.map((col) => (
              <FooterColumn key={col.title} title={col.title} links={col.links} />
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-white/20 pt-6 text-sm md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 uppercase">
            {socials.map((s) => (
              <li key={s.label}>
                <RollingLink href={s.href}>{s.label}</RollingLink>
              </li>
            ))}
          </ul>
          <p className="uppercase" aria-label="Language: English">
            ENG <span aria-hidden="true">↓</span>
          </p>
          <p className="text-gray-400">{legalLine}</p>
        </div>
      </div>
    </footer>
  );
}
