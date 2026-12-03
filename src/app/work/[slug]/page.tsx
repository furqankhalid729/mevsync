import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHero } from "@/components/pages/PageHero";
import { StatsGrid } from "@/components/pages/StatsGrid";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import { caseStudies, getCase, getNextCase } from "@/content/pages/work";

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) return { title: "Not found" };
  return { title: `${c.client}: ${c.tag}`, description: c.oneLiner };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) notFound();
  const next = getNextCase(c.slug);

  const blocks = [
    { title: "Challenge", body: c.challenge },
    { title: "Approach", body: c.approach },
    { title: "Outcome", body: c.outcome },
  ];

  return (
    <>
      <PageHero eyebrow={`${c.tag} / ${c.industry}`} title={c.client} intro={c.oneLiner} />

      <section className="bg-white px-5 md:px-8">
        <ParallaxImage
          src={c.cover.src}
          alt={c.cover.alt}
          sizes="100vw"
          priority
          className="aspect-[4/3] md:aspect-[16/9]"
        />
      </section>

      <section className="bg-white px-5 py-24 md:px-8 md:py-36">
        <div className="grid gap-12 md:grid-cols-[1fr_2fr]">
          <dl className="space-y-6 text-sm uppercase">
            <div>
              <dt className="text-gray-600">Industry</dt>
              <dd className="mt-1">{c.industry}</dd>
            </div>
            <div>
              <dt className="text-gray-600">Year</dt>
              <dd className="mt-1">{c.year}</dd>
            </div>
            <div>
              <dt className="text-gray-600">Services</dt>
              <dd className="mt-1">{c.services.join(", ")}</dd>
            </div>
          </dl>
          <div>
            <h2 className="sr-only">Overview</h2>
            <RevealText as="p" className="text-2xl font-medium leading-snug tracking-tight md:text-4xl">
              {c.overview}
            </RevealText>
          </div>
        </div>

        <div className="mt-24 grid gap-12 md:grid-cols-3">
          {blocks.map((b) => (
            <div key={b.title}>
              <h2 className="text-sm uppercase text-gray-600">/ {b.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-gray-800">{b.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-black px-5 py-24 text-white md:px-8" data-header-theme="dark" aria-label="Results">
        <StatsGrid stats={c.stats} tone="dark" size="lg" />
      </section>

      <section className="bg-white px-5 py-24 md:px-8 md:py-36" aria-label="Gallery">
        <div className="grid gap-4 md:grid-cols-2 md:gap-8">
          {c.gallery.map((g, i) => (
            <ParallaxImage
              key={g.src}
              src={g.src}
              alt={g.alt}
              sizes="(min-width: 768px) 50vw, 100vw"
              className={i === 0 || i === 3 ? "aspect-[16/10] md:col-span-2" : "aspect-[4/5]"}
            />
          ))}
        </div>
      </section>

      <section className="bg-tint-warm px-5 py-24 md:px-8 md:py-36">
        <figure className="mx-auto max-w-4xl">
          <RevealText as="blockquote" className="text-3xl font-medium leading-tight tracking-tight md:text-6xl">
            <p>&ldquo;{c.quote.text}&rdquo;</p>
          </RevealText>
          <figcaption className="mt-8 text-sm uppercase text-gray-700">
            {c.quote.name}, {c.quote.role}
          </figcaption>
        </figure>
      </section>

      <section className="bg-black px-5 py-24 text-white md:px-8 md:py-36" data-header-theme="dark">
        <p className="text-sm uppercase text-gray-500">/ Next project</p>
        <Link href={`/work/${next.slug}`} data-cursor="view" className="group mt-6 block">
          <span className="relative mb-6 block aspect-[16/7] overflow-hidden">
            <Image
              src={next.cover.src}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-70 transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-105 motion-reduce:transition-none"
            />
          </span>
          <span className="block text-[clamp(2.5rem,9vw,8rem)] font-semibold leading-none tracking-tighter">
            {next.client} <span aria-hidden="true" className="text-accent">→</span>
          </span>
          <span className="sr-only">Next project: {next.client}</span>
        </Link>
        <CtaLink href="/work" className="mt-12">All work</CtaLink>
      </section>
    </>
  );
}
