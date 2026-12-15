import { ImageResponse } from "next/og";

/*
 * The default social share card (1200x630). Next applies it to every route as
 * og:image / twitter:image via the metadata file convention. A page can still
 * override it by placing its own opengraph-image in that route segment.
 */
export const alt = "MEVSYNC — websites, software, AI, brands and stores for the US, UAE and UK";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          color: "#ffffff",
          fontFamily: "sans-serif",
          backgroundColor: "#050308",
          backgroundImage:
            "radial-gradient(900px 520px at 78% 18%, rgba(194,164,252,0.42), transparent 60%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 60, fontWeight: 700, letterSpacing: "-0.03em" }}>
          mevsync
          <span style={{ color: "#C2A4FC" }}>.</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 82, fontWeight: 700, lineHeight: 1.03, letterSpacing: "-0.02em", maxWidth: 940 }}>
            Nothing moves forward in isolation.
          </div>
          <div style={{ marginTop: 28, fontSize: 30, lineHeight: 1.35, color: "rgba(255,255,255,0.65)", maxWidth: 860 }}>
            Websites, software, AI, brands and stores for companies in the US, UAE and UK.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
