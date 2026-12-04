import { Marquee } from "@/components/motion/Marquee";
import type { MarqueeItem } from "@/types/content";

/*
 * Studio stats, same layout as the client logo row: a fixed label on the left
 * and the figures scrolling past on the right (big light number, small
 * uppercase caption). Edges fade; hover pauses.
 */
export function StatsMarquee({
  title,
  items,
  tone = "light",
}: {
  title?: string;
  items: MarqueeItem[];
  /** "dark": white figures and label, for black pages. */
  tone?: "light" | "dark";
}) {
  const ink = tone === "dark" ? "text-white" : "text-black";
  return (
    <section aria-label="Studio stats" className="relative z-1 pt-4 pb-16 lg:pt-0 lg:pb-24">
      <div className="content-container grid items-center gap-10 lg:grid-cols-[300px_1fr] lg:gap-10">
        {title ? (
          <p className={`text-body-md max-w-[300px] ${ink}`}>
            <span className="text-accent-muted">/ </span>
            {title}
          </p>
        ) : null}
        <Marquee
          duration={35}
          fill={2}
          className="min-w-0 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]"
          itemClassName="gap-20 pr-20"
        >
          {items.map((item) => (
            <div key={item.label} className={`flex shrink-0 flex-col whitespace-nowrap ${ink}`}>
              {item.value ? (
                <span className="text-[44px] leading-[1] font-light tracking-[-0.06em] lg:text-[52px]">
                  {item.value}
                </span>
              ) : null}
              <span className="mt-2 text-[14px] leading-[18px] tracking-[-0.02em] uppercase">
                {item.label}
              </span>
            </div>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
