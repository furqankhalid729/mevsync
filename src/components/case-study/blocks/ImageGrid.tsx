import Image from "next/image";
import type { GridImage, ImageGridBlock } from "../types";
import { isVideo, strapiMediaUrl } from "../media";
import { Block } from "./_shared";

const COLUMN_BASIS: Record<string, string> = {
  equal: "", // flex-1 default
  "one-third": "basis-full md:basis-1/3",
  half: "basis-full md:basis-1/2",
  "two-thirds": "basis-full md:basis-2/3",
};

const ASPECT: Record<GridImage["aspectRatio"], string> = {
  original: "",
  square: "aspect-square",
  portrait: "aspect-[3/4]",
  landscape: "aspect-[4/3]",
  wide: "aspect-video",
  fill: "aspect-[3/4] md:aspect-auto md:h-full",
};

const isGif = (src: string) => src.toLowerCase().split("?")[0].endsWith(".gif");

function GridFigure({ image }: { image: GridImage }) {
  const media = image.file;
  if (!media?.url) return null;
  const src = strapiMediaUrl(media.url);
  const ratio = ASPECT[image.aspectRatio] ?? "";
  const fitted = image.aspectRatio !== "original";

  return (
    <figure className="min-w-0 flex-1">
      <div className={`relative overflow-hidden rounded-md bg-gray-100 ${ratio}`}>
        {isVideo(media) ? (
          <video
            src={src}
            autoPlay
            muted
            loop
            playsInline
            className={fitted ? "absolute inset-0 h-full w-full object-cover" : "h-auto w-full"}
          />
        ) : fitted ? (
          <Image
            src={src}
            alt={image.alt ?? media.alternativeText ?? ""}
            fill
            sizes="(min-width: 768px) 50vw, 92vw"
            unoptimized={isGif(src)}
            className="object-cover"
          />
        ) : (
          <Image
            src={src}
            alt={image.alt ?? media.alternativeText ?? ""}
            width={media.width ?? 1600}
            height={media.height ?? 900}
            sizes="(min-width: 768px) 50vw, 92vw"
            unoptimized={isGif(src)}
            className="h-auto w-full"
          />
        )}
      </div>
      {image.caption ? (
        <figcaption className="text-body-xs mt-3 text-gray-500">{image.caption}</figcaption>
      ) : null}
    </figure>
  );
}

export function ImageGrid({ block }: { block: ImageGridBlock }) {
  const columns = (block.columns ?? []).filter((c) => (c.images ?? []).some((i) => i.file?.url));
  if (!columns.length) return null;

  return (
    <Block>
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-6">
        {columns.map((col) => (
          <div
            key={col.id}
            className={`flex min-w-0 flex-1 flex-col gap-6 ${COLUMN_BASIS[col.width] ?? ""}`}
          >
            {(col.images ?? [])
              .filter((i) => i.file?.url)
              .map((img) => (
                <GridFigure key={img.id} image={img} />
              ))}
          </div>
        ))}
      </div>
    </Block>
  );
}
