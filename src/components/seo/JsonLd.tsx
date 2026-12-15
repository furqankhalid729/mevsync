/**
 * Renders a JSON-LD structured-data block as a plain <script> (the approach the
 * Next.js guide recommends for structured data). "<" is escaped so a stray tag
 * in the data can't break out of the script element — see the same guide.
 *
 * Pass one schema object, or an array of them for a page that carries several.
 */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
