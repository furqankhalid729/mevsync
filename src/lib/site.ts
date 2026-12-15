/**
 * The site's canonical origin, used for absolute URLs in metadata, the sitemap
 * and robots.txt. Override per environment with `NEXT_PUBLIC_SITE_URL` (any
 * trailing slash is stripped); defaults to the production domain.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mevsync.com").replace(/\/+$/, "");
