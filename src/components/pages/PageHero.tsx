import type { ReactNode } from "react";
import { RevealText } from "@/components/motion/RevealText";
import { cn } from "@/lib/cn";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  intro?: string;
  tone?: "light" | "dark";
  children?: ReactNode;
}

/** Shared inner-page hero: eyebrow, giant headline with accent full stop, intro. */
export function PageHero({ eyebrow, title, intro, tone = "light", children }: PageHeroProps) {
  const dark = tone === "dark";
  return (
    <section
      className={cn(
        "px-5 pb-16 pt-40 md:px-8 md:pb-24 md:pt-52",
        dark ? "bg-black text-white" : "bg-white text-black",
      )}
      data-header-theme={dark ? "dark" : undefined}
    >
      {eyebrow ? (
        <p className={cn("mb-6 text-sm uppercase", dark ? "text-gray-500" : "text-gray-600")}>
          / {eyebrow}
        </p>
      ) : null}
      <RevealText
        as="h1"
        variant="hero"
        className="max-w-[16ch] text-[clamp(3rem,10vw,9rem)] font-semibold leading-[0.92] tracking-tighter"
      >
        {title}
        <span className={dark ? "text-accent" : "text-accent-dark"}>.</span>
      </RevealText>
      {intro ? (
        <RevealText
          as="p"
          variant="hero"
          delay={0.45}
          className={cn("mt-8 max-w-xl text-lg md:text-xl", dark ? "text-gray-300" : "text-gray-700")}
        >
          {intro}
        </RevealText>
      ) : null}
      {children}
    </section>
  );
}
