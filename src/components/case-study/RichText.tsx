/*
 * Renders CKEditor HTML authored in the CRM, safely.
 *
 * Server component: the HTML is sanitised at render time with DOMPurify
 * (jsdom-backed on the server). Steps:
 *   1. convert CKEditor <oembed> media to responsive <iframe>/<video>
 *   2. demote any <h1> to <h2> (case-study pages own the single <h1>)
 *   3. sanitise — allow a small media/table tag set, forbid style/form/script,
 *      drop iframes whose host is not allowlisted, force external links to
 *      open safely.
 *
 * The output is wrapped in `.ck-content` so the scoped CSS in globals.css
 * styles it on-brand. Isolated from the hand-built marketing components.
 */
import DOMPurify from "isomorphic-dompurify";
import { toEmbed } from "./video";

const IFRAME_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";

const ALLOWED_IFRAME_HOSTS = [
  "www.youtube-nocookie.com",
  "www.youtube.com",
  "youtube.com",
  "player.vimeo.com",
];

/** Replace CKEditor media embeds with responsive players. */
function convertEmbeds(html: string): string {
  // CKEditor emits <figure class="media"><oembed url="…"></oembed></figure>,
  // sometimes a bare <oembed>. Match either and swap in a real player.
  return html.replace(
    /(?:<figure[^>]*class="[^"]*media[^"]*"[^>]*>\s*)?<oembed[^>]*\burl="([^"]+)"[^>]*>\s*<\/oembed>(?:\s*<\/figure>)?/gi,
    (_match, rawUrl: string) => {
      const embed = toEmbed(rawUrl);
      if (!embed) return "";
      const inner =
        embed.kind === "file"
          ? `<video src="${embed.src}" controls playsinline></video>`
          : `<iframe src="${embed.src}" allow="${IFRAME_ALLOW}" allowfullscreen loading="lazy"></iframe>`;
      return `<div class="ck-media">${inner}</div>`;
    },
  );
}

function demoteHeadings(html: string): string {
  return html.replace(/<h1(\b[^>]*)>/gi, "<h2$1>").replace(/<\/h1>/gi, "</h2>");
}

function sanitize(html: string): string {
  // Drop iframes pointing at hosts we do not trust.
  DOMPurify.addHook("uponSanitizeElement", (node, data) => {
    if (data.tagName !== "iframe") return;
    const el = node as Element;
    const src = el.getAttribute("src") ?? "";
    let ok = false;
    try {
      ok = ALLOWED_IFRAME_HOSTS.includes(new URL(src).host);
    } catch {
      ok = false;
    }
    if (!ok) el.remove();
  });

  // Make external links open safely.
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName !== "A") return;
    const el = node as Element;
    const href = el.getAttribute("href") ?? "";
    if (/^https?:\/\//i.test(href)) {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  });

  // Synchronous: no await between add/sanitize/remove, so the global hooks
  // cannot interleave with another render.
  const clean = DOMPurify.sanitize(html, {
    ADD_TAGS: ["iframe", "video", "source"],
    ADD_ATTR: [
      "allow",
      "allowfullscreen",
      "frameborder",
      "loading",
      "target",
      "controls",
      "playsinline",
      "loop",
      "muted",
      "autoplay",
    ],
    FORBID_TAGS: ["style", "form", "input", "button", "script"],
    FORBID_ATTR: ["style"],
  });
  DOMPurify.removeAllHooks();
  return clean as string;
}

/*
 * Cache the sanitised HTML. DOMPurify runs on jsdom, which calls `new Date()`
 * internally; under Cache Components that unstable value is only allowed inside
 * a cached scope, so the whole transform lives behind "use cache". Keyed by the
 * raw HTML string, it is also pure reuse across renders.
 */
async function sanitizeCached(html: string): Promise<string> {
  "use cache";
  return sanitize(demoteHeadings(convertEmbeds(html)));
}

export async function RichText({ html }: { html: string | null | undefined }) {
  if (!html?.trim()) return null;
  const clean = await sanitizeCached(html);
  if (!clean.trim()) return null;
  return <div className="ck-content" dangerouslySetInnerHTML={{ __html: clean }} />;
}
