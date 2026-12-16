/*
 * Renders a Strapi case-study `body` (dynamic zone) in authored order.
 * Each section type maps to a component in the registry; unknown
 * `__component` values are skipped silently so a new CRM block never
 * crashes the page (doc §4.0). This pipeline is intentionally isolated
 * from the hand-built marketing sections.
 */
import type { ComponentType } from "react";
import type { Block } from "./types";
import { SectionHeading } from "./blocks/SectionHeading";
import { TextBlock } from "./blocks/TextBlock";
import { BulletList } from "./blocks/BulletList";
import { DetailsList } from "./blocks/DetailsList";
import { ImageGrid } from "./blocks/ImageGrid";
import { Quote } from "./blocks/Quote";
import { StatsRow } from "./blocks/StatsRow";
import { VideoEmbed } from "./blocks/VideoEmbed";
import { CtaBanner } from "./blocks/CtaBanner";
import { Divider } from "./blocks/Divider";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const registry: Record<Block["__component"], ComponentType<{ block: any }>> = {
  "blocks.section-heading": SectionHeading,
  "blocks.text": TextBlock,
  "blocks.bullet-list": BulletList,
  "blocks.details-list": DetailsList,
  "blocks.image-grid": ImageGrid,
  "blocks.quote": Quote,
  "blocks.stats-row": StatsRow,
  "blocks.video-embed": VideoEmbed,
  "blocks.cta-banner": CtaBanner,
  "blocks.divider": Divider,
};

export function BlockRenderer({ blocks }: { blocks: Block[] | null | undefined }) {
  if (!blocks?.length) return null;
  return (
    <>
      {blocks.map((block) => {
        const Component = registry[block.__component];
        if (!Component) return null; // unknown block — skip
        return <Component key={`${block.__component}-${block.id}`} block={block} />;
      })}
    </>
  );
}
