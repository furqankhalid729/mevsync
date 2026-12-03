import { RevealText } from "@/components/motion/RevealText";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  tone?: "light" | "dark";
  className?: string;
}

/** "Title. subtitle" headline with the accent full stop. */
export function SectionHeading({ title, subtitle, tone = "light", className }: SectionHeadingProps) {
  return (
    <RevealText
      as="h2"
      className={cn(
        "text-[clamp(2.5rem,7vw,6.5rem)] font-semibold leading-[0.95] tracking-tighter",
        className,
      )}
    >
      {title}
      <span className={tone === "dark" ? "text-accent" : "text-accent-dark"}>.</span>
      {subtitle ? (
        <>
          {" "}
          <span className={tone === "dark" ? "text-gray-500" : "text-gray-400"}>{subtitle}</span>
        </>
      ) : null}
    </RevealText>
  );
}
