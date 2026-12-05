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
function Eyebrow({ children }: { children: string }) {
  return (
    <p className="text-caption leading-none tracking-[-0.01em] text-black">
      <span className="text-accent-muted">/ </span>
      {children}
    </p>
  );
}

function TextBlock({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <div>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-5 text-heading-md">
        {title}
        <Dot />
      </h2>
      <p className="mt-6 text-body-xs leading-[1.55] text-black">{body}</p>
    </div>
  );
}

const LATTICE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='166' height='288' viewBox='0 0 166 288'%3E%3Cpath d='M0 0H166M0 144H166M0 0V288M0 0L166 288M166 0L0 288' fill='none' stroke='%23000' stroke-opacity='0.06' stroke-width='1'/%3E%3C/svg%3E\")";

interface ServiceDetailViewProps {
  service: Service;
  detail: ServiceDetail;
  work: WorkCard[];
  /** The other services, for the closing cards. */
  others: { service: Service; href: string }[];
}

/**
 * Service detail page: editorial white column (hero, approach, chapters with
 * capabilities, summary, quote), a sliding-title project grid, FAQs, a
 * closing call to action over two image rows, then the other services.
 */
export function ServiceDetailView({ service, detail, work, others }: ServiceDetailViewProps) {
  const half = Math.ceil(detail.gallery.length / 2);
  const rows = [detail.gallery.slice(0, half), detail.gallery.slice(half)];

  return (
    <>
      {/* Hero */}
      <section className="bg-white pt-36 pb-20 text-black md:pt-44 md:pb-28">
        <div className="content-container">
          <div className="mx-auto grid max-w-[820px] items-end gap-x-8 gap-y-6 lg:grid-cols-[140px_1fr_auto]">
            <p className="order-2 text-caption leading-tight lg:order-none">
              <span className="text-accent-muted">/ </span>
              {detail.kicker}
            </p>
            <RevealText
              as="h1"
              className="order-1 max-w-[560px] text-heading-lg lg:order-none"
            >
              {detail.headline}
              <Dot />
            </RevealText>
            <p className="order-3 text-caption leading-tight text-gray-500 uppercase lg:order-none">
              ({service.title})
            </p>
          </div>
          <Crossfade
            images={detail.heroImages}
            priority
            sizes="(min-width: 900px) 820px, 92vw"
            className="mx-auto mt-10 aspect-[16/10] max-w-[820px] rounded-md bg-[#f4f4f4] md:mt-14"
          />
        </div>
      </section>

      {/* Approach, chapters, summary, quote */}
      <article className="bg-white pb-24 text-black md:pb-32">
        <div className="content-container">
          <div className="mx-auto max-w-[560px]">
            <div className="border-b border-dotted border-gray-300 pb-14">
              <TextBlock {...detail.approach} />
            </div>

            {detail.chapters.map((c) => (
              <section
                key={c.title}
                aria-label={c.title}
                className="border-b border-dotted border-gray-300 py-14 md:py-16"
              >
                <Eyebrow>{c.eyebrow}</Eyebrow>
                <h2 className="mt-5 text-heading-md">
                  {c.title}
                  <Dot />
                </h2>
                <div className="relative mt-8 aspect-[5/4] overflow-hidden rounded-md bg-[#f4f4f4]">
                  <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 640px) 560px, 92vw" className="object-cover" />
                </div>
                <p className="mt-8 text-body-xs leading-[1.55] text-black/80">{c.body}</p>
                <p className="mt-8 text-caption tracking-[0.04em] text-gray-500 uppercase">Capabilities</p>
                <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
                  {c.capabilities.map((cap) => (
                    <li key={cap} className="flex items-center gap-3 text-body-md leading-snug tracking-[-0.02em]">
                      <span aria-hidden className="size-1.5 shrink-0 bg-accent-muted" />
                      {cap}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <div className="pt-14 md:pt-16">
              <TextBlock {...detail.summary} />
            </div>

            {detail.quote ? (
              <figure className="mt-16 border-l-2 border-accent-muted pl-6 md:mt-20 md:pl-8">
                <blockquote className="text-heading-md">
                  &ldquo;{detail.quote.text}&rdquo;
                </blockquote>
                <figcaption className="mt-8 text-body-xs">
                  <span className="font-bold">{detail.quote.name}</span>
                  {detail.quote.role ? `, ${detail.quote.role}` : null}
                </figcaption>
              </figure>
            ) : null}

            <p className="mt-14 text-body-xs leading-[1.55] md:mt-16">{detail.closing}</p>
            {work.length ? (
              <div className="mt-8 flex justify-center">
                <CtaLink href="#work" arrow="↓">
                  {detail.workCta}
                </CtaLink>
              </div>
            ) : null}
          </div>
        </div>
      </article>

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
          <ul className="content-container mt-8 grid gap-6 sm:grid-cols-2 md:mt-10 md:[&:has(>li:hover)>li:not(:hover)]:opacity-70 md:[&:has(>li:hover)>li:not(:hover)]:blur-[2px]">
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
                    {c.client} {c.industry ? <span className="font-medium text-white/75">({c.industry})</span> : null}
                  </p>
                  <span className="absolute right-5 bottom-5 rounded-sm bg-white/20 px-2.5 py-1.5 text-caption leading-none font-bold text-white/90 uppercase backdrop-blur-sm">
                    {c.tag}
                  </span>
                </div>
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
            <FaqList groups={[{ id: "service-faqs", title: "Frequently asked questions", items: detail.faqs }]} numbered={false} />
          </div>
        </section>
      ) : null}

      {/* Next challenge + image rows */}
      <section aria-labelledby="service-next-heading" className="overflow-hidden bg-white pt-24 pb-20 text-black md:pt-32 md:pb-28">
        <div className="content-container flex flex-col items-center text-center">
          <p className="text-caption">Your next challenge.</p>
          <RevealText
            as="h2"
            id="service-next-heading"
            className="mt-6 max-w-[900px] text-heading-xl text-balance"
          >
            {detail.next.title}
            <Dot />
          </RevealText>
          <p className="mt-8 max-w-[540px] text-body-xs leading-[1.55]">{detail.next.body}</p>
          <CtaLink href="/contact" className="mt-8">
            {detail.next.cta}
          </CtaLink>
        </div>
        {detail.gallery.length ? (
        <div aria-hidden className="mt-16 flex flex-col gap-3 md:mt-20">
          {rows.map((row, r) => (
            <Marquee key={r} duration={60} fill={2} reverse={r === 1} itemClassName="gap-3 pr-3">
              {row.map((g) => (
                <div key={g.src} className="relative size-[140px] shrink-0 overflow-hidden rounded-md bg-gray-100 md:size-[170px]">
                  <Image src={g.src} alt="" fill sizes="170px" className="object-cover" />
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
          <PageIntro id="more-services-heading" title="More services" subtitle="More ways to make an impact.">
            Explore other ways we can help your brand or business move forward.
          </PageIntro>
          <ul className="mx-auto mt-14 grid max-w-[820px] gap-6 sm:grid-cols-3 md:mt-20 md:[&:has(>li:hover)>li:not(:hover)]:opacity-70 md:[&:has(>li:hover)>li:not(:hover)]:blur-[2px]">
            {others.map(({ service: s, href }) => (
              <li key={s.id} className="transition-[filter,opacity] duration-(--duration-card)">
                <Link href={href} className="group flex flex-col gap-4">
                  <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-gray-900">
                    {s.images[0] ? (
                      <Image
                        src={s.images[0].src}
                        alt={s.images[0].alt}
                        fill
                        sizes="(min-width: 640px) 260px, 92vw"
                        className="object-cover transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-[1.04] motion-reduce:transition-none"
                      />
                    ) : null}
                  </div>
                  <div className="text-body-xs leading-tight">
                    <p className="font-bold uppercase">{s.title}</p>
                    <p className="mt-1 text-white/55">({s.tagline})</p>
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
