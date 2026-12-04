import type { ImpactStat } from "@/content/pages/impact";

// Each card gets its own soft green glow so the grid doesn't look stamped.
const glows = [
  "radial-gradient(90%_55%_at_10%_95%,rgba(31,211,143,0.28),transparent_70%)",
  "radial-gradient(80%_50%_at_30%_100%,rgba(31,211,143,0.2),transparent_70%)",
  "radial-gradient(110%_70%_at_95%_0%,rgba(31,211,143,0.42),transparent_65%)",
  "radial-gradient(80%_55%_at_90%_95%,rgba(31,211,143,0.22),transparent_70%)",
  "radial-gradient(110%_60%_at_0%_0%,rgba(31,211,143,0.38),transparent_65%)",
  "radial-gradient(90%_60%_at_100%_100%,rgba(31,211,143,0.18),transparent_70%)",
  "radial-gradient(90%_55%_at_50%_100%,rgba(31,211,143,0.16),transparent_70%)",
  "radial-gradient(110%_70%_at_100%_100%,rgba(31,211,143,0.4),transparent_65%)",
];

/**
 * Tall stat cards: figure and caption at the top, a short line at the bottom.
 * Hovering brightens the card's glow.
 */
export function ImpactStatCards({ stats }: { stats: ImpactStat[] }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
      {stats.map((s, i) => (
        <li
          key={s.label}
          style={{ backgroundImage: glows[i % glows.length].replaceAll("_", " ") }}
          className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-md bg-[#0b0d0c] p-6 transition-[filter] duration-(--duration-card) hover:brightness-125 sm:aspect-[3/4.4] lg:p-7"
        >
          <div>
            <p className="text-[clamp(2.25rem,3vw,2.75rem)] leading-none font-light tracking-[-0.05em]">
              {s.value}
            </p>
            <p className="mt-2 text-[11px] leading-tight tracking-[0.01em] text-white/75 uppercase">
              {s.label}
            </p>
          </div>
          <p className="max-w-[220px] text-[13px] leading-[1.45] text-white">{s.body}</p>
        </li>
      ))}
    </ul>
  );
}
