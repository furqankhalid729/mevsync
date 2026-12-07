// Plain JavaScript on purpose: a .ts config has to be compiled by Next's
// native SWC binary before the build can start, and hosts with an old glibc
// (Hostinger shared Node hosting) can't load that binary. For the same reason
// `npm run build` uses Webpack: Turbopack has no WebAssembly fallback.
// Tailwind runs through postcss.config.mjs.

/** @type {import("next").NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Self-contained server in .next/standalone: run it with `node server.js`,
  // no build tools or compiler needed on the host.
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
      // CRM uploads (Strapi media library).
      { protocol: "https", hostname: "crm.mevsync.com", pathname: "/uploads/**" },
    ],
  },
};

export default nextConfig;
