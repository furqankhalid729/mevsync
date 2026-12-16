/* Small presentational helpers shared by the CRM body blocks. */
import type { ReactNode } from "react";

/** The "/ Label" eyebrow used across the case-study design. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-body-xs font-bold uppercase tracking-[0.04em]">
      <span className="text-accent-dark">/ </span>
      {children}
    </p>
  );
}

/** Standard vertical rhythm wrapper for a body section. */
export function Block({ children }: { children: ReactNode }) {
  return <section className="content-container py-10 md:py-14">{children}</section>;
}
