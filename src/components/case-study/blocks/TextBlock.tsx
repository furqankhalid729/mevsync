import type { TextBlock as TextBlockData } from "../types";
import { RichText } from "../RichText";
import { Block } from "./_shared";

export function TextBlock({ block }: { block: TextBlockData }) {
  if (!block.body?.trim()) return null;
  return (
    <Block>
      <div className="md:grid md:grid-cols-12 md:gap-8">
        <div className="md:col-span-10 md:col-start-2">
          <RichText html={block.body} />
        </div>
      </div>
    </Block>
  );
}
