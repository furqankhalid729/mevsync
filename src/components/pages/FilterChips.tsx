"use client";

import { cn } from "@/lib/cn";

interface FilterChipsProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  tone?: "light" | "dark";
}

export const ALL = "All";

/** Single-select chip group (toggle buttons with aria-pressed). */
export function FilterChips({ label, options, value, onChange, tone = "light" }: FilterChipsProps) {
  const dark = tone === "dark";
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {[ALL, ...options].map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm uppercase transition-colors duration-(--duration-fast) motion-reduce:transition-none",
              dark
                ? active
                  ? "border-white bg-white text-black"
                  : "border-gray-700 text-white hover:border-white"
                : active
                  ? "border-black bg-black text-white"
                  : "border-gray-300 text-black hover:border-black",
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
