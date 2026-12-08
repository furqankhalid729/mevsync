import { SceneHost } from "@/components/webgl";
import { RevealText } from "@/components/motion/RevealText";
import { CtaLink } from "@/components/motion/CtaLink";
import type { DisplayText } from "@/types/content";

/** Black statement block, centered at header width, over an interactive point sphere. */
export function StatementScene({ data }: { data: DisplayText }) {
  // Full-screen scenes (aurora, flow field) get the tall, edge-faded
  // treatment; other scenes keep the plain black block.
  const aurora = data.scene === "aurora" || data.scene === "flowField";
  return (
    <section
      data-header-theme="dark"
      className={`relative isolate flex items-center overflow-hidden bg-black py-28 text-white ${aurora ? "min-h-svh" : "min-h-[85svh]"}`}
    >
      {data.scene ? (
        <SceneHost
          scene={data.scene}
          className={
            aurora
              ? // Scene held to the page max width, every edge melting into black.
                "absolute inset-y-0 left-1/2 -z-10 w-[min(100vw,var(--layout-header-max))] -translate-x-1/2 [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent),linear-gradient(to_bottom,transparent,#000_10%,#000_82%,transparent)]"
              : "absolute inset-0 -z-10"
          }
        />
      ) : null}
      <div className="content-container flex flex-col items-center gap-8 text-center">
        {data.eyebrow ? (
          <p className="text-body-xs font-medium uppercase text-accent">{data.eyebrow}</p>
        ) : null}
        <RevealText
          as="h2"
          className={`text-display-xl w-full text-balance lg:text-[164px] lg:leading-[136px] ${aurora ? "[text-shadow:0_0_40px_rgba(194,164,252,0.25)]" : ""}`}
        >
          {data.title}
          <span className="text-accent">.</span>
        </RevealText>
        {data.body ? (
          <RevealText as="p" className={`text-body-md max-w-[670px] ${aurora ? "text-white" : "text-gray-300"}`}>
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
