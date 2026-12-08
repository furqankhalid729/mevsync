import type { Program } from "@/content/pages/programs";

/**
 * Program cards: a tall dark-green tile with the program's initial, then the
 * name and a short tagline in brackets. Siblings dim and blur while one is
 * hovered, like the work grid.
 */
export function ProgramTiles({ programs }: { programs: Program[] }) {
  return (
    <ul className="-mx-(--spacing-safe-area) flex snap-x snap-mandatory gap-4 overflow-x-auto px-(--spacing-safe-area) pb-6 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:gap-7 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden md:[&:has(>li:hover)>li:not(:hover)]:opacity-70 md:[&:has(>li:hover)>li:not(:hover)]:blur-[2px]">
      {programs.map((p) => (
        <li
          key={p.id}
          className="w-[62vw] max-w-[280px] shrink-0 snap-start transition-[filter,opacity] duration-(--duration-card) ease-(--ease-default) motion-reduce:transition-none md:w-auto md:max-w-none"
        >
          <div className="group flex flex-col gap-4 text-white">
            <div
              aria-hidden
              className="relative grid aspect-[2/3] place-items-center overflow-hidden rounded-md bg-[#0b0718] [background-image:radial-gradient(120%_70%_at_20%_0%,rgba(194,164,252,0.38),transparent_60%),radial-gradient(90%_60%_at_90%_100%,rgba(123,79,196,0.55),transparent_70%)]"
            >
              <span className="text-[clamp(4rem,7vw,7rem)] leading-none font-medium tracking-[-0.05em] transition-transform duration-(--duration-card) ease-(--ease-default) group-hover:scale-110 motion-reduce:transition-none">
                {p.title.charAt(0)}
                <span className="text-accent">.</span>
              </span>
            </div>
            <div className="flex flex-col gap-1 text-body-xs leading-tight">
              <h3 className="font-bold tracking-[-0.01em] uppercase">{p.title}</h3>
              <p className="text-white/55">({p.tagline})</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
