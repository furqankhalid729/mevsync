import type { DetailsListBlock } from "../types";
import { Block, Eyebrow } from "./_shared";

export function DetailsList({ block }: { block: DetailsListBlock }) {
  const rows = (block.rows ?? []).filter((r) => r.label?.trim() && r.value?.trim());
  if (!rows.length) return null;

  return (
    <Block>
      <div className="md:grid md:grid-cols-12 md:gap-8">
        <div className="md:col-span-10 md:col-start-2">
          {block.eyebrow ? <div className="mb-5"><Eyebrow>{block.eyebrow}</Eyebrow></div> : null}
          {block.heading ? (
            <h3 className="text-heading-md font-medium text-balance">{block.heading}</h3>
          ) : null}
          {block.intro ? <p className="text-body-md mt-4 text-gray-600">{block.intro}</p> : null}

          <dl className="mt-8 divide-y divide-black/10 border-y border-black/10">
            {rows.map((row) => (
              <div key={row.id} className="grid gap-1 py-5 md:grid-cols-3 md:gap-8">
                <dt className="text-body-xs font-bold uppercase tracking-[0.04em] md:col-span-1">
                  {row.label}
                </dt>
                <dd className="text-body-md text-gray-700 md:col-span-2">
                  {row.url ? (
                    <a
                      href={row.url}
                      target={row.openInNewTab ? "_blank" : undefined}
                      rel={row.openInNewTab ? "noopener noreferrer" : undefined}
                      className="underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-black"
                    >
                      {row.value}
                    </a>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Block>
  );
}
