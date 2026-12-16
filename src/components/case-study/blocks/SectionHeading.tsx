import type { SectionHeadingBlock } from "../types";
import { Block, Eyebrow } from "./_shared";

export function SectionHeading({ block }: { block: SectionHeadingBlock }) {
  if (!block.heading?.trim()) return null;
  return (
    <Block>
      <div className="md:grid md:grid-cols-12 md:gap-8">
        <div className="md:col-span-10 md:col-start-2">
          {block.eyebrow ? <div className="mb-5">{<Eyebrow>{block.eyebrow}</Eyebrow>}</div> : null}
          <h2 className="text-heading-lg font-medium uppercase text-balance">
            {block.heading}
            <span className="text-accent-dark">.</span>
          </h2>
          {block.intro ? (
            <p className="text-body-lg mt-6 max-w-[760px] text-gray-600">{block.intro}</p>
          ) : null}
        </div>
      </div>
    </Block>
  );
}
