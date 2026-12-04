import type { Metadata } from "next";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="flex min-h-svh flex-col justify-center bg-black px-5 py-40 text-white md:px-8" data-header-theme="dark">
      <p className="text-body-xs uppercase text-gray-500">/ Error 404</p>
      <RevealText as="h1" variant="hero" className="mt-6 text-[clamp(4rem,16vw,15rem)] font-medium leading-[0.9] tracking-tighter">
        Lost in space<span className="text-accent">.</span>
      </RevealText>
      <p className="mt-8 max-w-md text-body-lg text-gray-300">The page you are looking for moved, vanished or never existed.</p>
      <div className="mt-10 flex flex-wrap gap-8">
        <CtaLink href="/">Back home</CtaLink>
        <CtaLink href="/impact">See our impact</CtaLink>
      </div>
    </section>
  );
}
