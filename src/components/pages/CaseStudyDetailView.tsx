import Image from "next/image";
import { WorkGrid } from "@/components/sections/WorkGrid";
import { BlockRenderer } from "@/components/case-study/BlockRenderer";
import { RichText } from "@/components/case-study/RichText";
import type { CaseStudyBody } from "@/lib/crm/case-study-detail";
import type { CaseStudyDetail, Img, WorkCard } from "@/types/content";

interface Props {
  study: CaseStudyDetail;
  /** Other projects shown under the page. */
  more: WorkCard[];
  /** CRM page-builder body + legacy fallback fields. */
  content?: CaseStudyBody;
}

/**
 * The CRM-authored narrative: the page-builder `body` when present, otherwise
 * the legacy challenge/solution/results HTML (doc §2.1). Rendered by the
 * isolated case-study module, kept apart from this bespoke layout.
 */
function CaseStudyBodyContent({ content }: { content: CaseStudyBody }) {
  if (content.body.length) return <BlockRenderer blocks={content.body} />;

  const legacy = [
    ["The challenge", content.challenge],
    ["Our solution", content.solution],
    ["The results", content.results],
  ].filter(([, html]) => html?.trim()) as [string, string][];

  if (!legacy.length) return null;

  return (
    <div className="pb-8 md:pb-12">
      {legacy.map(([label, html]) => (
        <section key={label} className="content-container py-10 md:py-14">
          <div className="md:grid md:grid-cols-12 md:gap-8">
            <div className="md:col-span-10 md:col-start-2">
              <p className="text-body-xs mb-5 font-bold uppercase tracking-[0.04em]">
                <span className="text-accent-dark">/ </span>
                {label}
              </p>
              <RichText html={html} />
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

/** Animated GIFs can't be optimised by next/image, so serve them as-is. */
const isGif = (src: string) => src.toLowerCase().split("?")[0].endsWith(".gif");

/** Full-bleed (content-width) image at its natural aspect ratio. */
function Media({ img, priority }: { img: Img; priority?: boolean }) {
  return (
    <Image
      src={img.src}
      alt={img.alt}
      width={img.width}
      height={img.height}
      sizes="(min-width: 1300px) 1300px, 92vw"
      priority={priority}
      unoptimized={isGif(img.src)}
      className="h-auto w-full rounded-md bg-gray-100"
    />
  );
}

/**
 * Project case study, modelled on the nk.studio /work layout:
 * meta-flanked hero headline, full-width cover, an overview with a facts
 * column, then the project images stacked full width.
 */
export function CaseStudyDetailView({ study, more, content }: Props) {
  const facts = [
    ["Sector", study.tag],
    ["Location", study.location],
    ["Year", study.year ? String(study.year) : ""],
  ].filter(([, v]) => v);

  return (
    <article className="bg-white text-black">
      <header className="content-container pt-40 md:pt-56">
        <div className="md:grid md:grid-cols-12 md:items-end md:gap-8">
          <h1 className="text-heading-xl font-medium uppercase md:order-2 md:col-span-8">
            {study.client}
            <span className="text-accent-dark">.</span>
          </h1>

          <div className="mt-10 flex justify-between gap-6 md:mt-0 md:contents">
            <div className="md:order-1 md:col-span-2">
              <p className="text-body-xs font-bold uppercase tracking-[0.04em]">
                <span className="text-accent-dark">/ </span>Year
              </p>
              <p className="text-body-md mt-1.5 text-gray-600">{study.year ?? "—"}</p>
            </div>

            <div className="text-right md:order-3 md:col-span-2 md:text-left">
              <p className="text-body-md text-gray-600">({study.tag})</p>
            </div>
          </div>
        </div>
      </header>

      <div className="content-container mt-12 md:mt-16">
        <Media img={study.cover} priority />
      </div>

      <section className="content-container py-24 md:py-32">
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 self-start md:col-span-4 md:grid-cols-1">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-body-xs font-bold uppercase tracking-[0.04em]">
                  <span className="text-accent-dark">/ </span>
                  {label}
                </dt>
                <dd className="text-body-md mt-1.5 text-gray-600">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="md:col-span-7 md:col-start-6">
            <p className="text-body-xs font-bold uppercase tracking-[0.04em]">
              <span className="text-accent-dark">/ </span>Overview
            </p>
            {study.excerpt ? (
              <h2 className="text-heading-md mt-5 font-medium text-balance">
                {study.excerpt}
              </h2>
            ) : null}
          </div>
        </div>
      </section>

      {content ? <CaseStudyBodyContent content={content} /> : null}

      {study.gallery.length ? (
        <div className="space-y-6 pb-8 md:space-y-10 md:pb-12">
          {study.gallery.map((img) => (
            <div key={img.src} className="content-container">
              <Media img={img} />
            </div>
          ))}
        </div>
      ) : null}

      {study.testimonial ? (
        <section aria-label="Client testimonial" className="content-container py-24 md:py-32">
          <figure className="mx-auto max-w-[900px]">
            <blockquote className="text-heading-md font-medium text-black">
              <span className="text-accent-dark">“</span>
              {study.testimonial.quote}
              <span className="text-accent-dark">”</span>
            </blockquote>
            <figcaption className="text-body-md mt-8 text-gray-600">
              <span className="font-bold text-black">{study.testimonial.author}</span>
              {study.testimonial.role ? ` — ${study.testimonial.role}` : ""}
            </figcaption>
          </figure>
        </section>
      ) : (
        <div className="pb-8 md:pb-12" />
      )}

      {more.length ? (
        <WorkGrid
          title="More work"
          subtitle="Other projects."
          cards={more}
          columns={2}
          cta={{ label: "Start a project", href: "/contact" }}
        />
      ) : null}
    </article>
  );
}
