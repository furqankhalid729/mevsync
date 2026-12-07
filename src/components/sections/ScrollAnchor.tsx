/** In-page anchor target (Lenis `anchors: true` handles the smooth scroll). */
export function ScrollAnchor({ id }: { id: string }) {
  return <div id={id} aria-hidden="true" className="scroll-mt-24" />;
}
