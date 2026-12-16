import type { DividerBlock } from "../types";

export function Divider({ block }: { block: DividerBlock }) {
  if ((block.style ?? "line") === "space") {
    return <div aria-hidden className="h-12 md:h-20" />;
  }
  return (
    <div className="content-container py-6 md:py-10">
      <hr className="border-t border-black/10" />
    </div>
  );
}
