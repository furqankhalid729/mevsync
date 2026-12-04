import { memo } from "react";
import { RevealText } from "@/components/motion/RevealText";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  tone?: "light" | "dark";
  className?: string;
  /** Overrides for the full stop and the subtitle colour. */
  dotClassName?: string;
  subtitleClassName?: string;
}

/**
 * "Title. subtitle" headline with the accent full stop.
 * Memoised: RevealText splits the text into lines in the DOM, so a parent
 * re-render (e.g. a carousel tick) must not make React patch those nodes.
 */
export const SectionHeading = memo(function SectionHeading({
  title,
  subtitle,
  tone = "light",
  className,
  dotClassName,
  subtitleClassName,
}: SectionHeadingProps) {
  return (
    <RevealText
      as="h2"
      className={cn(
        "text-[clamp(2.5rem,7vw,6.5rem)] font-semibold leading-[0.95] tracking-tighter",
        className,
      )}
    >
      {title}
      <span className={dotClassName ?? (tone === "dark" ? "text-accent" : "text-accent-dark")}>.</span>
      {subtitle ? (
        <>
          {" "}
          <span className={subtitleClassName ?? (tone === "dark" ? "text-gray-500" : "text-gray-400")}>{subtitle}</span>
        </>
      ) : null}
    </RevealText>
  );
});
