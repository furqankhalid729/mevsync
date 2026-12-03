import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/pages/PageHero";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import { team, values } from "@/content/pages/team";
import { awardOrgs } from "@/content/pages/awards";

export const metadata: Metadata = {
  title: "Studio",
  description: "Meet the Mevsync studio: our values, our people and our recognition.",
};

export default function StudioPage() {
  const total = awardOrgs.reduce((n, o) => n + o.count, 0);
  return (
    <>
      <PageHero
        eyebrow="Studio"
        title="Small team, big ambition"
        intro="Mevsync is a placeholder studio of strategists, designers and engineers who build brands and products that last."
      />

      <section className="bg-white px-5 pb-24 md:px-8 md:pb-36">
        <RevealText as="p" className="max-w-4xl text-2xl font-medium leading-snug tracking-tight md:text-4xl">
          We started Mevsync because great work kept getting lost between strategy decks, design files and
          engineering tickets. So we put everyone in one room, with one goal, and one shared definition of done.
        </RevealText>
      </section>

      <section className="bg-black px-5 py-24 text-white md:px-8 md:py-36" data-header-theme="dark" aria-labelledby="values">
        <h2 id="values" className="text-sm uppercase text-gray-500">/ Values</h2>
        <ul className="mt-10 grid gap-px bg-gray-800 sm:grid-cols-2">
          {values.map((v) => (
            <li key={v.title} className="bg-black p-8 md:p-12">
              <h3 className="text-3xl font-semibold tracking-tight md:text-4xl">{v.title}</h3>
              <p className="mt-4 max-w-sm text-gray-400">{v.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white px-5 py-24 md:px-8 md:py-36">
        <RevealText as="h2" className="text-[clamp(2.5rem,7vw,6.5rem)] font-semibold leading-[0.95] tracking-tighter">
          The people<span className="text-accent-dark">.</span>
        </RevealText>
        <ul className="mt-16 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
          {team.map((p) => (
            <li key={p.name}>
              <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
                <Image
                  src={p.image.src}
                  alt={p.image.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                  className="object-cover grayscale transition duration-(--duration-card) ease-(--ease-default) hover:scale-105 hover:grayscale-0 motion-reduce:transition-none"
                />
              </div>
              <p className="mt-3 text-lg font-medium">{p.name}</p>
              <p className="text-sm uppercase text-gray-600">{p.role}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-black px-5 py-24 text-white md:px-8" data-header-theme="dark">
        <p className="text-sm uppercase text-gray-500">/ Awards</p>
        <p className="mt-6 text-[clamp(3rem,9vw,8rem)] font-semibold leading-none tracking-tighter">
          {total} <span className="text-gray-500">awards and counting</span>
        </p>
        <CtaLink href="/awards" className="mt-10">See all awards</CtaLink>
      </section>
    </>
  );
}
