import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CtaLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  /** "sm": compact link. "lg": hero CTA (body-lg, bold, 10px hit padding). */
  size?: "sm" | "lg";
  /** Trailing glyph; "↓" for in-page jumps. */
  arrow?: string;
}

/**
 * Text CTA with an accent underline that wipes out to the right and back in
 * from the left on hover, plus a nudging arrow.
 */
export function CtaLink({ href, children, className, size = "sm", arrow = "→" }: CtaLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 uppercase",
        size === "lg" ? "text-body-md sm:text-body-lg p-[10px] font-bold" : "text-body-xs font-medium",
        className,
      )}
    >
      <span className="relative pb-1">
        {children}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-(--cta-underline-height) origin-right bg-accent-muted transition-transform duration-(--duration-default) ease-(--ease-default) group-hover:scale-x-0 group-focus-visible:scale-x-0 motion-reduce:transition-none"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-(--cta-underline-height) origin-left scale-x-0 bg-accent-muted transition-transform delay-150 duration-(--duration-default) ease-(--ease-default) group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:hidden"
        />
      </span>
      <span
        aria-hidden="true"
        className="transition-transform duration-(--duration-arrow) ease-(--ease-default) group-hover:translate-x-1 motion-reduce:transition-none"
      >
        {arrow}
      </span>
    </Link>
  );
}
