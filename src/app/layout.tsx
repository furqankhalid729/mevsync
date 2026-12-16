import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { SmoothScrollProvider } from "@/providers/SmoothScrollProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Cursor } from "@/components/layout/Cursor";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/site";
import { siteSchema } from "@/lib/schema";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const SITE_DESCRIPTION =
  "MEVSYNC builds websites, software, AI, brands, and stores for companies in the United States, the UAE, and the United Kingdom.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "MEVSYNC", template: "%s | MEVSYNC" },
  description: SITE_DESCRIPTION,
  icons: {
    icon: "/favicon.jpg",
    shortcut: "/favicon.jpg",
    apple: "/favicon.jpg",
  },
  // Baseline for any page that doesn't set its own; most do via buildMetadata.
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "MEVSYNC",
    title: "MEVSYNC",
    description: SITE_DESCRIPTION,
    locale: "en_US",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MEVSYNC",
    description: SITE_DESCRIPTION,
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${dmSans.variable} antialiased`}>
      <body className="font-sans">
        <JsonLd data={siteSchema()} />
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
