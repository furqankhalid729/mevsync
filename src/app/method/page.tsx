import type { Metadata } from "next";
import { PageHero } from "@/components/pages/PageHero";
import { SceneHost } from "@/components/webgl";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import { methodSteps } from "@/content/pages/method";

export const metadata: Metadata = {
  title: "Method",
  description: "The six-step Mevsync process, from listening to evolving.",
};

export default function MethodPage() {
  return (
    <>
      <PageHero
        eyebrow="Method"
        title="Align what matters"
        intro="A repeatable process that keeps teams aligned and work moving. Six steps, no mystery."
      />
      <section className="relative overflow-hidden bg-black text-white" data-header-theme="dark">
        <SceneHost scene="pointSphere" className="absolute inset-0 opacity-60" />
        <div className="relative px-5 py-24 md:px-8 md:py-36">
          <RevealText as="h2" className="max-w-3xl text-[clamp(2.5rem,7vw,6rem)] font-semibold leading-[0.95] tracking-tighter">
            Six steps from question to launch<span className="text-accent">.</span>
          </RevealText>
          <ol className="mt-20 grid gap-px bg-gray-800/60 md:grid-cols-2 lg:grid-cols-3">
            {methodSteps.map((s, i) => (
              <li key={s.title} className="bg-black/80 p-8 backdrop-blur-sm md:p-10">
                <span className="text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-4xl font-semibold tracking-tighter">{s.title}</h3>
                <p className="mt-4 text-gray-300">{s.body}</p>
              </li>
            ))}
          </ol>
          <CtaLink href="/programs" className="mt-14">Explore programs</CtaLink>
        </div>
      </section>
    </>
  );
}
