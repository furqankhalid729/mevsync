import { SceneHost } from "@/components/webgl";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import { HeroClocks } from "@/components/sections/HeroClocks";
import type { DisplayText } from "@/types/content";

/**
 * Hero, laid out like the reference: a lg spacer, then a content-width box with
 * 80px vertical padding. The WebGL scene is centered on that box and 200px
 * taller than it, so the room/floor bleed above and below the copy.
 *
 * The headline stays real DOM text for SEO and accessibility; a faint red/blue
 * text-shadow approximates the chromatic fringing the reference gets from
 * rendering its copy in WebGL.
 */
export function HeroDisplay({ data, size = "xl" }: { data: DisplayText; size?: "xl" | "lg" }) {
  return (
    <section className="relative overflow-x-clip">
      <div aria-hidden className="space-h-lg" />
      <div className="content-container max-w-(--layout-header-max)">
        <div className="relative w-full py-[80px]">
          {size === "xl" ? (
            <HeroClocks className="absolute top-1/2 left-0 z-1 hidden -translate-y-1/2 flex-col gap-7 lg:flex" />
          ) : null}
          {data.scene ? (
            <SceneHost
              scene={data.scene}
              className="pointer-events-none absolute top-1/2 left-1/2 h-[calc(100%+200px)] w-[min(100vw,var(--layout-header-max))] -translate-x-1/2 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] -translate-y-1/2"
            />
          ) : null}
          <div className="relative z-1 flex w-full flex-col items-center">
            <RevealText
              as="h1"
              variant="hero"
              className={`text-display-xl w-full text-center ${size === "lg" ? "max-w-[900px] lg:text-[112px] lg:leading-[0.95]" : "max-w-[1120px] lg:text-[92px] lg:leading-[0.95]"} text-balance text-black [text-shadow:-2px_0_rgba(255,40,90,0.32),2px_0_rgba(30,110,255,0.32)]`}
            >
              {data.title}
              <span className="text-accent-muted [text-shadow:none]">.</span>
            </RevealText>
            <div aria-hidden className="space-h-lg" />
            {data.body ? (
              <RevealText as="p" variant="hero" delay={0.5} className="text-body-md w-full max-w-[670px] text-center text-black">
                {data.body}
              </RevealText>
            ) : null}
            <div aria-hidden className="space-h-xs" />
            {data.cta ? (
              <CtaLink href={data.cta.href} size="lg" className="text-black">
                {data.cta.label}
              </CtaLink>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
