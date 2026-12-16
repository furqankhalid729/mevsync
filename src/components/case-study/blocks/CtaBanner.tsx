import Link from "next/link";
import type { CtaBannerBlock } from "../types";
import { Block } from "./_shared";

const STYLES: Record<string, string> = {
  primary:
    "bg-black text-white hover:bg-accent-dark",
  secondary:
    "border border-black text-black hover:bg-black hover:text-white",
  ghost:
    "text-black underline decoration-black/30 underline-offset-4 hover:decoration-black",
};

export function CtaBanner({ block }: { block: CtaBannerBlock }) {
  if (!block.heading?.trim()) return null;
  const cta = block.cta;
  const variant = cta?.style ?? "primary";
  const isButton = variant !== "ghost";

  return (
    <Block>
      <div className="rounded-xl bg-[#f4f4f4] px-8 py-16 text-center md:px-16 md:py-24">
        <h2 className="text-heading-lg mx-auto max-w-[760px] font-medium text-balance">
          {block.heading}
          <span className="text-accent-dark">.</span>
        </h2>
        {block.subheading ? (
          <p className="text-body-lg mx-auto mt-5 max-w-[620px] text-gray-600">{block.subheading}</p>
        ) : null}
        {cta?.url && cta.label ? (
          <div className="mt-10">
            <Link
              href={cta.url}
              className={
                isButton
                  ? `inline-block rounded-full px-8 py-3.5 text-body-xs font-bold uppercase tracking-[0.04em] transition-colors ${STYLES[variant]}`
                  : `text-body-xs font-bold uppercase tracking-[0.04em] transition-colors ${STYLES[variant]}`
              }
            >
              {cta.label}
            </Link>
          </div>
        ) : null}
      </div>
    </Block>
  );
}
