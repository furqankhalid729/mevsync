import { SceneHost } from "@/components/webgl";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import type { DisplayText } from "@/types/content";

/**
 * Hero: centered DOM headline over a lazy WebGL backdrop (wireframe room, grid
 * floor and lattice beam). The headline stays real DOM text for SEO and
 * accessibility; a faint red/blue text-shadow approximates the chromatic
 * fringing the reference gets from rendering its copy in WebGL.
 */
export function HeroDisplay({ data }: { data: DisplayText }) {
  return (
    <section className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-5 pb-16 pt-28 text-center md:px-8">
      {data.scene ? (
        <SceneHost scene={data.scene} className="absolute inset-0 -z-10" />
      ) : null}
      <RevealText
        as="h1"
        variant="hero"
        className="max-w-[9ch] text-[clamp(3.5rem,10.5vw,11rem)] font-medium leading-[0.92] tracking-[-0.04em] text-gray-900 [text-shadow:-1.5px_0_rgba(255,40,90,0.28),1.5px_0_rgba(30,110,255,0.28)]"
      >
        {data.title}
        <span className="text-accent [text-shadow:none]">.</span>
      </RevealText>
      <div className="mt-10 flex max-w-2xl flex-col items-center gap-8 md:mt-14">
        {data.body ? (
          <RevealText as="p" className="text-base leading-relaxed text-gray-900 md:text-lg">
            {data.body}
          </RevealText>
        ) : null}
        {data.cta ? (
          <CtaLink href={data.cta.href} className="text-base font-semibold">
            {data.cta.label}
          </CtaLink>
        ) : null}
      </div>
    </section>
  );
}
