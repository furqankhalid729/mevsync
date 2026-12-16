import Image from "next/image";
import type { QuoteBlock } from "../types";
import { imageProps } from "../media";
import { Block } from "./_shared";

export function Quote({ block }: { block: QuoteBlock }) {
  if (!block.quote?.trim()) return null;
  const avatar = imageProps(block.authorImage);
  const meta = [block.authorRole, block.authorCompany].filter(Boolean).join(", ");

  return (
    <Block>
      <figure className="mx-auto max-w-[900px] text-center">
        <blockquote className="text-heading-md font-medium text-balance">
          <span className="text-accent-dark">“</span>
          {block.quote}
          <span className="text-accent-dark">”</span>
        </blockquote>
        {block.authorName || meta ? (
          <figcaption className="mt-8 flex items-center justify-center gap-4">
            {avatar ? (
              <Image
                src={avatar.src}
                alt={avatar.alt || block.authorName || ""}
                width={48}
                height={48}
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : null}
            <span className="text-body-md text-gray-600">
              {block.authorName ? (
                <span className="font-bold text-black">{block.authorName}</span>
              ) : null}
              {block.authorName && meta ? " — " : null}
              {meta}
            </span>
          </figcaption>
        ) : null}
      </figure>
    </Block>
  );
}
