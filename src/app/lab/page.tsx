import type { Metadata } from "next";
import { RevealText } from "@/components/motion/RevealText";
import { RollingLink } from "@/components/motion/RollingLink";
import { CtaLink } from "@/components/motion/CtaLink";
import { Marquee } from "@/components/motion/Marquee";
import { ParallaxImage } from "@/components/motion/ParallaxImage";

export const metadata: Metadata = { title: "Lab" };

const words = ["Strategy", "Brand", "Digital", "Product", "Motion", "Labs"];

function Label({ children }: { children: string }) {
  return <p className="mb-8 text-sm uppercase text-gray-500">/ {children}</p>;
}

export default function LabPage() {
  return (
    <>
      <section className="min-h-svh bg-white px-5 pb-24 pt-40 md:px-8">
        <Label>RevealText (hero + scroll)</Label>
        <RevealText as="h1" variant="hero" className="text-[11vw] font-semibold leading-[0.95] tracking-tighter">
          Primitives lab<span className="text-accent">.</span>
        </RevealText>
        <RevealText as="p" className="mt-8 max-w-xl text-xl text-gray-700">
          Each section below demonstrates one motion primitive. The header
          swaps theme over the black sections and hides when you scroll down.
        </RevealText>
      </section>

      <section className="bg-black px-5 py-32 text-white md:px-8" data-header-theme="dark">
        <Label>RollingLink + CtaLink</Label>
        <ul className="flex flex-wrap gap-x-10 gap-y-4 text-3xl font-medium uppercase">
          {["Impact", "Work", "Services", "Studio"].map((l) => (
            <li key={l}>
              <RollingLink href="/lab">{l}</RollingLink>
            </li>
          ))}
        </ul>
        <div className="mt-12">
          <CtaLink href="/">See our impact</CtaLink>
        </div>
      </section>

      <section className="bg-white py-32">
        <div className="px-5 md:px-8">
          <Label>Marquee (scroll to speed up, hover to pause)</Label>
        </div>
        <Marquee duration={25} showPauseButton itemClassName="gap-12 pr-12">
          {words.map((w) => (
            <span key={w} className="text-7xl font-semibold uppercase tracking-tighter">
              {w}
            </span>
          ))}
        </Marquee>
      </section>

      <section className="bg-black px-5 py-32 text-white md:px-8" data-header-theme="dark">
        <Label>ParallaxImage</Label>
        <ParallaxImage
          src="https://picsum.photos/id/1015/1600/1000"
          alt="Placeholder landscape"
          sizes="(min-width: 768px) 80vw, 100vw"
          className="aspect-[16/10] w-full max-w-5xl"
        />
      </section>

      <section className="bg-white px-5 py-32 md:px-8">
        <Label>Cursor (hover the card)</Label>
        <div
          data-cursor="View"
          className="grid aspect-video max-w-3xl place-items-center rounded-2xl bg-gray-100 text-2xl font-medium"
        >
          Hover me
        </div>
      </section>
    </>
  );
}
