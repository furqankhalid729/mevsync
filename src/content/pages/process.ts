export interface ProcessStep {
  /** Zero-padded step number, e.g. "01". */
  step: string;
  title: string;
  /** One-line description. */
  line: string;
  /** Image in /public/assets. */
  image: string;
}

/**
 * How MEVSYNC works, start to finish. One image per step lives in
 * /public/assets (named after the step).
 */
export const processSteps: ProcessStep[] = [
  { step: "01", title: "Discover", line: "We listen first, then ask the questions that matter.", image: "/assets/Discover.jpg" },
  { step: "02", title: "Define", line: "Turning insights into a clear, focused direction.", image: "/assets/Define.jpg" },
  { step: "03", title: "Design", line: "Ideas take shape, sweated down to the last detail.", image: "/assets/Design.jpg" },
  { step: "04", title: "Build", line: "Clean code that makes the hard parts feel simple.", image: "/assets/Build.jpg" },
  // TODO: swap for /assets/Animate.jpg once that image is added to /public/assets.
  { step: "05", title: "Animate", line: "Motion that brings every frame to life.", image: "/assets/18.jpg" },
  { step: "06", title: "Launch", line: "Shipped with care, tested to hold up.", image: "/assets/Launch.jpg" },
  { step: "07", title: "Grow", line: "We stay close, measure, and keep improving.", image: "/assets/Grow.jpg" },
];
