import type { Metadata } from "next";
import { home } from "@/content/home";
import { SliceZone } from "@/components/sections/SliceZone";

export const metadata: Metadata = {
  title: { absolute: "Mevsync | Build what matters" },
  description:
    "Mevsync is a placeholder studio for brands, products and stories that move the numbers that count.",
};

export default function Home() {
  return <SliceZone slices={home.slices} />;
}
