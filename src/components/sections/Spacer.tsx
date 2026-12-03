import type { CSSProperties } from "react";

interface SpacerProps {
  size: 72 | 100 | 152 | 200 | 256;
}

/** Vertical rhythm slice. Halved below md so mobile does not feel empty. */
export function Spacer({ size }: SpacerProps) {
  return (
    <div
      aria-hidden="true"
      style={{ "--spacer": `${size}px` } as CSSProperties}
      className="h-[calc(var(--spacer)*0.55)] md:h-(--spacer)"
    />
  );
}
