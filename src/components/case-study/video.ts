/*
 * Normalise a user-supplied video URL into an embeddable form.
 * Supports YouTube, Vimeo and direct file URLs (doc §4.8).
 */
export type Embed =
  | { kind: "iframe"; src: string }
  | { kind: "file"; src: string }
  | null;

export function toEmbed(url: string | null | undefined): Embed {
  if (!url) return null;
  const u = url.trim();

  // Direct video file
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(u)) return { kind: "file", src: u };

  // YouTube: watch?v=, youtu.be/, /embed/, /shorts/
  const yt =
    u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/i);
  if (yt) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${yt[1]}` };

  // Vimeo
  const vimeo = u.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo) return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeo[1]}` };

  // Already an embed URL — trust as iframe
  if (/^https?:\/\//i.test(u)) return { kind: "iframe", src: u };

  return null;
}
