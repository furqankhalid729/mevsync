import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { SmoothScrollProvider } from "@/providers/SmoothScrollProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Cursor } from "@/components/layout/Cursor";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Mevsync", template: "%s | Mevsync" },
  description: "Mevsync: placeholder studio site built with Next.js, GSAP and Lenis.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${dmSans.variable} antialiased`}>
      <body className="font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-white focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <SmoothScrollProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <Cursor />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
