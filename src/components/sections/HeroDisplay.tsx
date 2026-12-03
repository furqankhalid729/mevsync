import { SceneHost } from "@/components/webgl";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import type { DisplayText } from "@/types/content";

/** Hero: DOM headline over a lazy WebGL backdrop (gradient fallback is built into SceneHost). */
export function HeroDisplay({ data }: { data: DisplayText }) {
  return (
    <section className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden px-5 pb-12 pt-32 md:px-8 md:pb-16">
      {data.scene ? (
        <SceneHost scene={data.scene} className="absolute inset-0 -z-10" />
      ) : null}
      <RevealText
        as="h1"
        variant="hero"
        className="text-[clamp(3.25rem,14vw,15rem)] font-semibold leading-[0.88] tracking-tighter"
      >
        {data.title}
        <span className="text-accent-dark">.</span>
      </RevealText>
      <div className="mt-8 flex flex-col items-start gap-6 md:mt-12 md:max-w-xl">
        {data.body ? (
          <RevealText as="p" className="text-lg leading-snug text-gray-800 md:text-xl">
            {data.body}
          </RevealText>
        ) : null}
        {data.cta ? <CtaLink href={data.cta.href}>{data.cta.label}</CtaLink> : null}
      </div>
    </section>
  );
}
