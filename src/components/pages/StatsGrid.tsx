import type { Stat } from "@/content/pages/types";
import { cn } from "@/lib/cn";
import { CountUp } from "./CountUp";

interface StatsGridProps {
  stats: Stat[];
  tone?: "light" | "dark";
  size?: "md" | "lg";
  className?: string;
}

export function StatsGrid({ stats, tone = "light", size = "md", className }: StatsGridProps) {
  const dark = tone === "dark";
  return (
    <dl
      className={cn(
        "grid gap-px sm:grid-cols-2",
        stats.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-4",
        dark ? "bg-gray-800" : "bg-gray-200",
        className,
      )}
    >
      {stats.map((s) => (
        <div key={s.label} className={cn("flex flex-col-reverse gap-2 p-6 md:p-10", dark ? "bg-black" : "bg-white")}>
          <dt className={cn("text-sm uppercase", dark ? "text-gray-400" : "text-gray-600")}>{s.label}</dt>
          <dd
            className={cn(
              "font-semibold leading-none tracking-tighter",
              size === "lg" ? "text-[clamp(3.5rem,8vw,7rem)]" : "text-[clamp(2.5rem,5vw,4.5rem)]",
            )}
          >
            <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
