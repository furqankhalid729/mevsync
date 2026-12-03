import Image from "next/image";
import type { Block } from "@/content/pages/insights";

/** Renders the typed block array. Server component. */
export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="mx-auto max-w-2xl space-y-8 text-lg leading-relaxed text-gray-800">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "paragraph":
            return <p key={i}>{b.text}</p>;
          case "heading":
            return (
              <h2 key={i} className="pt-6 text-3xl font-semibold tracking-tight text-black md:text-4xl">
                {b.text}
              </h2>
            );
          case "quote":
            return (
              <blockquote key={i} className="border-l-4 border-accent-dark pl-6 text-2xl font-medium leading-snug text-black md:text-3xl">
                <p>{b.text}</p>
                {b.cite ? <footer className="mt-3 text-sm uppercase text-gray-600">{b.cite}</footer> : null}
              </blockquote>
            );
          case "image":
            return (
              <figure key={i} className="md:-mx-16">
                <div className="relative aspect-video overflow-hidden">
                  <Image src={b.image.src} alt={b.image.alt} fill sizes="(min-width: 768px) 800px, 100vw" className="object-cover" />
                </div>
                {b.caption ? <figcaption className="mt-3 text-sm text-gray-600">{b.caption}</figcaption> : null}
              </figure>
            );
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return (
              <Tag key={i} className={b.ordered ? "list-decimal space-y-3 pl-6" : "list-disc space-y-3 pl-6"}>
                {b.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </Tag>
            );
          }
        }
      })}
    </div>
  );
}
