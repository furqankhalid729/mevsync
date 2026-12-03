import { SceneHost } from "@/components/webgl";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import type { DisplayText } from "@/types/content";

/** Black statement block with a point-sphere backdrop. */
export function StatementScene({ data }: { data: DisplayText }) {
  return (
    <section
      data-header-theme="dark"
      className="relative isolate flex min-h-[85svh] items-center overflow-hidden bg-black px-5 py-28 text-white md:px-8"
    >
      {data.scene ? (
        <SceneHost scene={data.scene} className="absolute inset-0 -z-10" />
      ) : null}
      <div className="mx-auto flex w-full max-w-[1600px] flex-col items-start gap-8">
        {data.eyebrow ? (
          <p className="text-sm font-medium uppercase text-accent">{data.eyebrow}</p>
        ) : null}
        <RevealText
          as="h2"
          className="text-[clamp(3rem,11vw,11rem)] font-semibold leading-[0.9] tracking-tighter"
        >
          {data.title}
          <span className="text-accent">.</span>
        </RevealText>
        {data.body ? (
          <RevealText as="p" className="max-w-xl text-lg leading-snug text-gray-300 md:text-xl">
            {data.body}
          </RevealText>
        ) : null}
        {data.cta ? (
          <CtaLink href={data.cta.href} className="text-white">
            {data.cta.label}
          </CtaLink>
        ) : null}
      </div>
    </section>
  );
}
