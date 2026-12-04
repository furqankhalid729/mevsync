import { SceneHost } from "@/components/webgl";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import type { DisplayText } from "@/types/content";

/** Black statement block, centered at header width, over an interactive point sphere. */
export function StatementScene({ data }: { data: DisplayText }) {
  return (
    <section
      data-header-theme="dark"
      className="relative isolate flex min-h-[85svh] items-center overflow-hidden bg-black py-28 text-white"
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
          className="text-display-xl w-full text-balance lg:text-[164px] lg:leading-[136px]"
        >
          {data.title}
          <span className="text-accent">.</span>
        </RevealText>
        {data.body ? (
          <RevealText as="p" className="text-body-md max-w-[670px] text-gray-300">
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
