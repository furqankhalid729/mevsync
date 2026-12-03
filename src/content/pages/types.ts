import type { Img } from "@/types/content";

export type { Img };

export function picsum(seed: string, width: number, height: number, alt: string): Img {
  return { src: `https://picsum.photos/seed/${seed}/${width}/${height}`, alt, width, height };
}

export interface Stat {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
}
