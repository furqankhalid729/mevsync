import Image from "next/image";
import Link from "next/link";
import { Crossfade } from "@/components/motion/Crossfade";
import { SlidingHeading } from "@/components/motion/SlidingHeading";
import { Marquee } from "@/components/motion/Marquee";
import { CtaLink } from "@/components/motion/CtaLink";
import { RevealText } from "@/components/motion/RevealText";
import { PageIntro } from "@/components/pages/PageIntro";
import { FaqList } from "@/components/pages/FaqList";
import type { ServiceDetail } from "@/content/pages/serviceDetails";
import type { Service } from "@/content/pages/services";
import type { WorkCard } from "@/types/content";

const Dot = () => <span className="text-accent-muted">.</span>;

/** Tiny "/ line" label above a heading. */
function Eyebrow({ children, tone = "light" }: { children: string; tone?: "light" | "dark" }) {
  return (
    <p className={`text-caption leading-none tracking-[-0.01em] ${tone === "dark" ? "text-white/70" : "text-black"}`}>
      <span className="text-accent-muted">/ </span>
      {children}
    </p>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

const LATTICE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='166' height='288' viewBox='0 0 166 288'%3E%3Cpath d='M0 0H166M0 144H166M0 0V288M0 0L166 288M166 0L0 288' fill='none' stroke='%23000' stroke-opacity='0.06' stroke-width='1'/%3E%3C/svg%3E\")";

const siblingBlur =
  "md:[&:has(>li:hover)>li:not(:hover)]:opacity-70 md:[&:has(>li:hover)>li:not(:hover)]:blur-[2px]";

interface ServiceDetailViewProps {
  service: Service;
  detail: ServiceDetail;
  work: WorkCard[];
  /** The other services, for the closing cards. */
  others: { service: Service; href: string }[];
}

/**
 * Service detail page, rendered from the CRM service entry:
 * hero, overview, numbered list of what the service covers, process steps,
 * client quote, related projects, FAQs, call to action over two image rows,
 * then the other services.
 */
export function ServiceDetailView({ service, detail, work, others }: ServiceDetailViewProps) {
  const half = Math.ceil(detail.gallery.length / 2);
  const rows = [detail.gallery.slice(0, half), detail.gallery.slice(half)].filter((r) => r.length);

  return (
    <>
      {/* Hero */}
      <section className="bg-white pt-36 pb-16 text-black md:pt-44 md:pb-24">
        <div className="content-container">
          <div className="mx-auto max-w-[1040px]">
            <div className="flex items-center justify-between gap-6 text-caption leading-none uppercase">
              <Link href="/services" className="transition-opacity hover:opacity-60">
                <span className="text-accent-muted">/ </span>Services
              </Link>
              <span className="text-gray-500">({detail.number})</span>
            </div>
            <RevealText as="h1" className="mt-8 max-w-[880px] text-heading-xl text-balance md:mt-10">
              {detail.headline}
              <Dot />
            </RevealText>
            <div className="mt-8 grid gap-6 md:mt-10 md:grid-cols-[1fr_auto] md:items-end">
              <p className="max-w-[520px] text-body-md">{detail.intro}</p>
              <CtaLink href={detail.next.cta.href}>{detail.next.cta.label}</CtaLink>
            </div>
          </div>
          {detail.heroImages.length ? (
            <Crossfade
              images={detail.heroImages}
              priority
              sizes="(min-width: 1100px) 1040px, 92vw"
              className="mx-auto mt-12 aspect-[16/9] max-w-[1040px] rounded-md bg-[#f4f4f4] md:mt-16"
            />
          ) : null}
        </div>
      </section>

      {/* Overview */}
      <section aria-labelledby="service-overview-heading" className="bg-white pb-20 text-black md:pb-28">
        <div className="content-container">
          <div className="mx-auto grid max-w-[1040px] gap-8 border-t border-dotted border-gray-300 pt-14 md:grid-cols-[1fr_1fr] md:gap-16 md:pt-20">
            <div>
              <Eyebrow>{detail.overview.eyebrow}</Eyebrow>
              <h2 id="service-overview-heading" className="mt-5 text-heading-md text-balance">
                {detail.overview.title}
                <Dot />
              </h2>
            </div>
            <div className="flex flex-col gap-5 md:pt-9">
              {detail.overview.body.map((p) => (
                <p key={p} className="text-body-md">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What the service covers */}
      {detail.features.length ? (
        <section
          data-header-theme="dark"
          aria-labelledby="service-features-heading"
          className="bg-black py-24 text-white md:py-32"
        >
          <div className="content-container">
            <PageIntro id="service-features-heading" title="What we deliver" subtitle={`${service.title}.`}>
              {`${detail.features.length} ways we help, from the first build to the work that keeps it improving.`}
            </PageIntro>
            <ol className={`mt-14 grid gap-x-8 sm:grid-cols-2 md:mt-20 lg:grid-cols-3 ${siblingBlur}`}>
              {detail.features.map((f, i) => (
                <li
                  key={f.title}
                  className="flex gap-5 border-t border-white/15 py-7 transition-[filter,opacity] duration-(--duration-card) md:py-8"
                >
                  <span className="pt-1 text-caption text-accent tabular-nums">{pad(i + 1)}</span>
                  <div>
                    <h3 className="text-heading-sm">{f.title}</h3>
                    {f.description ? (
                      <p className="mt-2 text-body-xs leading-[1.5] text-white/65">{f.description}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* Process */}
      {detail.process.length ? (
        <section aria-labelledby="service-process-heading" className="bg-white py-24 text-black md:py-32">
          <div className="content-container">
            <div className="mx-auto max-w-[1040px]">
              <Eyebrow>How we work</Eyebrow>
              <h2 id="service-process-heading" className="mt-5 text-heading-lg">
                Our process
                <Dot />
              </h2>
              <ol className="mt-12 grid gap-px overflow-hidden rounded-md bg-gray-200 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
                {detail.process.map((p) => (
                  <li
                    key={p.step}
                    className="flex flex-col gap-14 bg-[#f7f7f7] p-6 md:gap-20 md:p-8"
                  >
                    <span className="text-figure text-accent-muted tabular-nums">{pad(p.step)}</span>
                    <div>
                      <p className="text-caption tracking-[0.04em] text-gray-500 uppercase">Step {p.step}</p>
                      <h3 className="mt-2 text-heading-sm">{p.title}</h3>
                      {p.description ? <p className="mt-2 text-body-xs leading-[1.5]">{p.description}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      ) : null}

      {/* Quote */}
      {detail.quote ? (
        <section aria-label="Client quote" className="bg-white pb-24 text-black md:pb-32">
          <div className="content-container">
            <figure className="mx-auto max-w-[820px] border-l-2 border-accent-muted pl-6 md:pl-10">
              <blockquote className="text-body-lg leading-[1.5] md:text-[26px] md:leading-[1.45] md:tracking-[-0.02em]">
                &ldquo;{detail.quote.text}&rdquo;
              </blockquote>
              <figcaption className="mt-8 text-body-xs">
                <span className="font-bold">{detail.quote.name}</span>
                {detail.quote.role ? <span className="text-gray-500"> · {detail.quote.role}</span> : null}
              </figcaption>
            </figure>
          </div>
        </section>
      ) : null}

      {/* Work */}
      {work.length ? (
        <section
          id="work"
          aria-labelledby="service-work-heading"
          className="relative scroll-mt-20 overflow-x-clip bg-[#f7f7f7] py-24 text-black md:py-32"
        >
          <div aria-hidden className="absolute inset-0" style={{ backgroundImage: LATTICE, backgroundPosition: "center top" }} />
          <div className="relative">
            <SlidingHeading id="service-work-heading">
              {detail.workTitle}
              <span className="text-accent">.</span>
            </SlidingHeading>
            <ul className={`content-container mt-8 grid gap-6 sm:grid-cols-2 md:mt-10 ${siblingBlur}`}>
              {work.map((c) => (
                <li key={c.slug} className="transition-[filter,opacity] duration-(--duration-card)">
                  <div className="group relative aspect-[5/4] overflow-hidden rounded-md bg-gray-200">
                    <Image
                      src={c.image.src}
                      alt={c.image.alt}
                      fill
                      sizes="(min-width: 640px) 640px, 92vw"
                      className="object-cover transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                    <p className="absolute top-5 left-5 text-body-xs font-bold text-white uppercase [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]">
                      {c.client}{" "}
                      {c.industry ? <span className="font-medium text-white/75">({c.industry})</span> : null}
                    </p>
                    <span className="absolute right-5 bottom-5 rounded-sm bg-white/20 px-2.5 py-1.5 text-caption leading-none font-bold text-white/90 uppercase backdrop-blur-sm">
                      {c.tag}
                    </span>
                  </div>
                  {c.summary ? <p className="mt-4 max-w-[520px] text-body-xs leading-[1.5]">{c.summary}</p> : null}
                </li>
              ))}
            </ul>
            <div className="content-container mt-14 flex flex-col items-center gap-8 text-center md:mt-20">
              <p className="max-w-[420px] text-body-xs leading-[1.5]">{detail.workBody}</p>
              <CtaLink href="/impact">See our impact</CtaLink>
            </div>
          </div>
        </section>
      ) : null}

      {/* FAQs */}
      {detail.faqs.length ? (
        <section aria-label="Frequently asked questions" className="bg-white py-24 text-black md:py-32">
          <div className="content-container mx-auto max-w-[820px]">
            <FaqList
              groups={[{ id: "service-faqs", title: "Frequently asked questions", items: detail.faqs }]}
              numbered={false}
            />
          </div>
        </section>
      ) : null}

      {/* Call to action + image rows */}
      <section
        aria-labelledby="service-next-heading"
        className="overflow-hidden border-t border-gray-100 bg-white pt-24 pb-20 text-black md:pt-32 md:pb-28"
      >
        <div className="content-container flex flex-col items-center text-center">
          <p className="text-caption">Your next challenge.</p>
          <RevealText as="h2" id="service-next-heading" className="mt-6 max-w-[900px] text-heading-xl text-balance">
            {detail.next.title}
            <Dot />
          </RevealText>
          <p className="mt-8 max-w-[540px] text-body-md">{detail.next.body}</p>
          <CtaLink href={detail.next.cta.href} className="mt-8">
            {detail.next.cta.label}
          </CtaLink>
        </div>
        {rows.length ? (
          <div aria-hidden className="mt-16 flex flex-col gap-3 md:mt-20">
            {rows.map((row, r) => (
              <Marquee key={r} duration={60} fill={2} reverse={r === 1} itemClassName="gap-3 pr-3">
                {row.map((g) => (
                  <div key={g.src} className="relative h-[140px] w-[200px] shrink-0 overflow-hidden rounded-md bg-gray-100 md:h-[170px] md:w-[240px]">
                    <Image src={g.src} alt="" fill sizes="240px" className="object-cover" />
                  </div>
                ))}
              </Marquee>
            ))}
          </div>
        ) : null}
      </section>

      {/* More services */}
      <section
        data-header-theme="dark"
        aria-labelledby="more-services-heading"
        className="bg-black py-24 text-white md:py-32"
      >
        <div className="content-container">
          <PageIntro id="more-services-heading" title="More services" subtitle="One roof for every digital possibility.">
            Explore the other ways MEVSYNC helps a business build, transform and grow.
          </PageIntro>
          <ul className={`mx-auto mt-14 grid max-w-[1120px] gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-20 lg:grid-cols-3 ${siblingBlur}`}>
            {others.map(({ service: s, href }) => (
              <li key={s.id} className="transition-[filter,opacity] duration-(--duration-card)">
                <Link href={href} className="group flex flex-col gap-4">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-gray-900">
                    {s.images[0] ? (
                      <Image
                        src={s.images[0].src}
                        alt={s.images[0].alt}
                        fill
                        sizes="(min-width: 1024px) 360px, (min-width: 640px) 46vw, 92vw"
                        className="object-cover transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-[1.04] motion-reduce:transition-none"
                      />
                    ) : null}
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="text-body-xs leading-tight">
                      <p className="text-caption text-white/45">{s.number}</p>
                      <p className="mt-1 font-bold uppercase">{s.title}</p>
                      <p className="mt-2 max-w-[320px] text-white/60">{s.summary}</p>
                    </div>
                    <span aria-hidden className="text-accent transition-transform duration-(--duration-arrow) group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-14 flex justify-center md:mt-20">
            <CtaLink href="/services" size="lg" className="text-white">
              View all services
            </CtaLink>
          </div>
        </div>
      </section>
    </>
  );
}
