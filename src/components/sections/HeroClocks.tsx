"use client";

import { useEffect, useState } from "react";

/** The three studio timezones, shown as live local clocks in the hero margin. */
const OFFICES = [
  { city: "Dubai", tz: "Asia/Dubai" },
  { city: "Islamabad", tz: "Asia/Karachi" },
  { city: "Cape Town", tz: "Africa/Johannesburg" },
] as const;

function timeIn(tz: string, now: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
}

export function HeroClocks({ className }: { className?: string }) {
  // null until mounted so server and first client render match ("--:--"),
  // avoiding a hydration mismatch on the time text.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <ul className={className} aria-label="Studio local times">
      {OFFICES.map((o) => (
        <li key={o.city} className="flex flex-col gap-1">
          <span className="text-caption uppercase text-gray-400">{o.city}</span>
          <time className="text-[17px] leading-none tabular-nums text-black">
            {now ? timeIn(o.tz, now) : "--:--"}
          </time>
        </li>
      ))}
    </ul>
  );
}
