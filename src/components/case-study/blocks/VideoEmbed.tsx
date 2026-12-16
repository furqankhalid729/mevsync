import type { VideoEmbedBlock } from "../types";
import { imageProps } from "../media";
import { toEmbed } from "../video";
import { Block } from "./_shared";

export function VideoEmbed({ block }: { block: VideoEmbedBlock }) {
  const embed = toEmbed(block.url);
  if (!embed) return null;
  const poster = imageProps(block.poster);

  return (
    <Block>
      <figure className="md:grid md:grid-cols-12 md:gap-8">
        <div className="md:col-span-10 md:col-start-2">
          <div className="relative aspect-video overflow-hidden rounded-md bg-gray-100">
            {embed.kind === "file" ? (
              <video
                src={embed.src}
                controls
                playsInline
                poster={poster?.src}
                className="absolute inset-0 h-full w-full"
              />
            ) : (
              <iframe
                src={embed.src}
                title={block.caption ?? "Video"}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            )}
          </div>
          {block.caption ? (
            <figcaption className="text-body-xs mt-3 text-gray-500">{block.caption}</figcaption>
          ) : null}
        </div>
      </figure>
    </Block>
  );
}
