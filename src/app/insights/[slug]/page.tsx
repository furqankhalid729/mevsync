import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/pages/ArticleBody";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import { articles, getArticle, getRelated } from "@/content/pages/insights";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return { title: "Not found" };
  return { title: a.title, description: a.excerpt };
}

export default async function ArticlePage({ params }: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  const related = getRelated(a.slug);

  return (
    <>
      <article className="bg-white px-5 pb-24 pt-40 md:px-8 md:pt-52">
        <header className="mx-auto max-w-4xl">
          <p className="text-sm uppercase text-gray-600">
            {a.category} / {a.date} / {a.readTime}
          </p>
          <RevealText
            as="h1"
            variant="hero"
            className="mt-6 text-[clamp(2.25rem,6vw,5.5rem)] font-semibold leading-[0.98] tracking-tighter"
          >
            {a.title}
          </RevealText>
        </header>
        <div className="relative mx-auto my-16 aspect-[16/9] max-w-6xl overflow-hidden">
          <Image src={a.cover.src} alt={a.cover.alt} fill priority sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover" />
        </div>
        <ArticleBody blocks={a.body} />
      </article>

      <section className="bg-black px-5 py-24 text-white md:px-8" data-header-theme="dark" aria-labelledby="related">
        <h2 id="related" className="text-sm uppercase text-gray-500">/ Related articles</h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-3">
          {related.map((r) => (
            <li key={r.slug}>
              <Link href={`/insights/${r.slug}`} data-cursor="view" className="group block">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={r.cover.src}
                    alt={r.cover.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-105 motion-reduce:transition-none"
                  />
                </div>
                <p className="mt-4 text-sm uppercase text-gray-500">{r.category}</p>
                <h3 className="mt-1 text-xl font-semibold leading-tight">{r.title}</h3>
              </Link>
            </li>
          ))}
        </ul>
        <CtaLink href="/insights" className="mt-14">All insights</CtaLink>
      </section>
    </>
  );
}
