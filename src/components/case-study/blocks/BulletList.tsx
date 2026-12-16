import type { BulletListBlock } from "../types";
import { Block, Eyebrow } from "./_shared";

const MARKERS: Record<NonNullable<BulletListBlock["style"]>, string> = {
  bullets: "•",
  checks: "✓",
  numbers: "", // rendered as an index below
};

export function BulletList({ block }: { block: BulletListBlock }) {
  const items = (block.items ?? []).filter((i) => i.title?.trim());
  if (!items.length) return null;
  const style = block.style ?? "bullets";

  return (
    <Block>
      <div className="md:grid md:grid-cols-12 md:gap-8">
        <div className="md:col-span-10 md:col-start-2">
          {block.eyebrow ? <div className="mb-5"><Eyebrow>{block.eyebrow}</Eyebrow></div> : null}
          {block.heading ? (
            <h3 className="text-heading-md font-medium text-balance">{block.heading}</h3>
          ) : null}
          {block.intro ? <p className="text-body-md mt-4 text-gray-600">{block.intro}</p> : null}

          <ul className="mt-8 space-y-6 border-t border-black/10">
            {items.map((item, i) => (
              <li key={item.id} className="flex gap-5 pt-6">
                <span
                  aria-hidden
                  className="text-body-xs mt-1 shrink-0 font-bold text-accent-dark tabular-nums"
                >
                  {style === "numbers" ? String(i + 1).padStart(2, "0") : MARKERS[style]}
                </span>
                <div>
                  <p className="text-heading-sm font-medium">{item.title}</p>
                  {item.description ? (
                    <p className="text-body-md mt-2 text-gray-600">{item.description}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Block>
  );
}
