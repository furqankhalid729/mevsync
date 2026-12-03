import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CtaLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

/** Text CTA with an underline that wipes out to the right and back in from the left. */
export function CtaLink({ href, children, className }: CtaLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 text-sm font-medium uppercase",
        className,
      )}
    >
      <span className="relative pb-1">
        {children}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-(--cta-underline-height) origin-right bg-current transition-transform duration-(--duration-default) ease-(--ease-default) group-hover:scale-x-0 group-focus-visible:scale-x-0 motion-reduce:transition-none"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-(--cta-underline-height) origin-left scale-x-0 bg-current transition-transform delay-150 duration-(--duration-default) ease-(--ease-default) group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:hidden"
        />
      </span>
      <span
        aria-hidden="true"
        className="transition-transform duration-(--duration-arrow) ease-(--ease-default) group-hover:translate-x-1 motion-reduce:transition-none"
      >
        →
      </span>
    </Link>
  );
}
