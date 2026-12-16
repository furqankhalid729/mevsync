import type { StatsRowBlock } from "../types";
import { Block } from "./_shared";

export function StatsRow({ block }: { block: StatsRowBlock }) {
  const stats = (block.stats ?? []).filter((s) => s.value?.trim() && s.label?.trim());
  if (!stats.length) return null;

  return (
    <Block>
      {block.heading ? (
        <h3 className="text-heading-md mb-10 font-medium text-balance">{block.heading}</h3>
      ) : null}
      <dl className="grid grid-cols-2 gap-x-8 gap-y-12 border-t border-black/10 pt-10 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.id}>
            <dd className="text-display-xl font-medium tracking-tight">
              {stat.value}
              {stat.suffix ? <span className="text-accent-dark">{stat.suffix}</span> : null}
            </dd>
            <dt className="text-body-md mt-3 font-bold uppercase tracking-[0.04em]">{stat.label}</dt>
            {stat.description ? (
              <p className="text-body-xs mt-2 text-gray-500">{stat.description}</p>
            ) : null}
          </div>
        ))}
      </dl>
    </Block>
  );
}
