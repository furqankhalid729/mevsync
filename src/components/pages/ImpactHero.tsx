import { SceneHost } from "@/components/webgl";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";

const glow = "[text-shadow:0_0_36px_rgba(194,164,252,0.28)]";

/**
 * Impact hero: "Empower brands" above a huge dotted globe, "globally." set
 * over its lower half, then the intro and a jump link to the results.
 */
export function ImpactHero() {
  return (
    <section
      data-header-theme="dark"
      aria-labelledby="impact-title"
      className="relative isolate overflow-hidden bg-black pt-36 pb-24 text-white md:pt-44 md:pb-32"
    >
      {/* Globe box: square, centred, its edge melting into the black. */}
      <SceneHost
        scene="globe"
        className="absolute top-[clamp(9rem,15vw,15rem)] left-1/2 -z-10 aspect-square w-[min(1200px,140vw)] -translate-x-1/2 [mask-image:radial-gradient(circle_at_center,#000_52%,transparent_71%)]"
      />

      <div className="content-container flex flex-col items-center text-center">
        <h1
          id="impact-title"
          className={`text-[clamp(4rem,11vw,10.5rem)] leading-[0.86] font-normal tracking-[-0.055em] ${glow}`}
        >
          <span className="block">Empower</span>
          <span className="block">brands</span>
          <span className="mt-[clamp(13rem,40vw,36rem)] block">
            globally<span className="text-accent">.</span>
          </span>
        </h1>

        <RevealText as="p" className="text-body-md mt-12 max-w-[600px] text-white">
          We bring business, creativity and technology together for ambitious organisations. Explore
          the projects and results that show what our work makes possible.
        </RevealText>
        <CtaLink href="#results" arrow="↓" className="mt-8 text-white">
          See the results
        </CtaLink>
      </div>
    </section>
  );
}
