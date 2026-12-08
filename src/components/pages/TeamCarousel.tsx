import Image from "next/image";
import type { Person } from "@/content/pages/team";

/**
 * Team portraits in a horizontal snap row that starts at the content edge and
 * runs off the right side of the screen. Portraits get a green duotone wash
 * so placeholder photos sit together; the role chip sits inside the image.
 */
export function TeamCarousel({ people }: { people: Person[] }) {
  return (
    <ul
      aria-label="Team"
      className="flex snap-x snap-mandatory scroll-pl-(--spacing-safe-area) gap-4 overflow-x-auto pr-(--spacing-safe-area) pb-4 pl-[max(var(--spacing-safe-area),calc((100vw-var(--layout-page-width))/2+var(--spacing-safe-area)))] [scrollbar-width:none] md:gap-5 [&::-webkit-scrollbar]:hidden md:[&:has(>li:hover)>li:not(:hover)]:opacity-70 md:[&:has(>li:hover)>li:not(:hover)]:blur-[2px]"
    >
      {people.map((m) => (
        <li
          key={m.name}
          className="w-[62vw] max-w-[260px] shrink-0 snap-start transition-[filter,opacity] duration-(--duration-card) md:w-[22vw]"
        >
          <div className="relative aspect-[3/4.4] overflow-hidden rounded-md bg-[#120b22]">
            <Image
              src={m.image.src}
              alt={m.image.alt}
              fill
              sizes="260px"
              className="object-cover grayscale"
            />
            <div aria-hidden className="absolute inset-0 bg-[#4a2f7a] mix-blend-color" />
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(90%_60%_at_80%_0%,rgba(194,164,252,0.25),transparent_70%)]"
            />
            <span className="absolute right-3 bottom-3 rounded-sm bg-white/15 px-2 py-1 text-caption leading-none font-bold text-white/85 uppercase backdrop-blur-sm">
              {m.role}
            </span>
          </div>
          <p className="mt-4 text-body-xs font-bold tracking-[-0.01em] uppercase">{m.name}</p>
          <p className="mt-1 text-body-xs leading-[1.4] text-white">{m.tagline}</p>
        </li>
      ))}
    </ul>
  );
}
