import { SceneHost } from "@/components/webgl";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import type { DisplayText } from "@/types/content";

/** Black statement block, centered at header width, over an interactive point sphere. */
export function StatementScene({ data }: { data: DisplayText }) {
  return (
    <section
      data-header-theme="dark"
      className="relative isolate flex min-h-svh items-center overflow-hidden bg-[#04100c] py-28 text-white"
    >
      {data.scene ? (
        <SceneHost scene={data.scene} className="absolute inset-0 -z-10" />
      ) : null}
      <div className="content-container flex flex-col items-center gap-8 text-center">
        {data.eyebrow ? (
          <p className="text-sm font-medium uppercase text-accent">{data.eyebrow}</p>
        ) : null}
        <RevealText
          as="h2"
          className="text-display-xl w-full text-balance lg:text-[164px] lg:leading-[136px] [text-shadow:0_0_40px_rgba(0,255,194,0.25)]"
        >
          {data.title}
          <span className="text-accent">.</span>
        </RevealText>
        {data.body ? (
          <RevealText as="p" className="text-body-md max-w-[670px] text-white">
            {data.body}
          </RevealText>
        ) : null}
        {data.cta ? (
          <CtaLink href={data.cta.href} size="lg" className="text-white">
            {data.cta.label}
          </CtaLink>
        ) : null}
      </div>
    </section>
  );
}
