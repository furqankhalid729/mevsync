import type { Img } from "./types";

export interface Person {
  /** Step title, shown as the card's bold label (e.g. "Discover"). */
  name: string;
  /** Step chip on the image (e.g. "Step 01"). */
  role: string;
  /** One short line under the title on cards. */
  tagline: string;
  image: Img;
}

/**
 * The carousel shows MEVSYNC's seven-step process (the role chip is the step
 * number, the name is the step title, the tagline is the line). Images live in
 * /public/assets, named after each step.
 */
const step = (num: string, title: string, file: string, line: string): Person => ({
  name: title,
  role: `Step ${num}`,
  tagline: line,
  image: { src: `/assets/${file}`, alt: `${title} — ${line}`, width: 800, height: 1000 },
});

export const team: Person[] = [
  step("01", "Discover", "Discover.jpg", "We listen first, then ask the questions that matter."),
  step("02", "Define", "Define.jpg", "Turning insights into a clear, focused direction."),
  step("03", "Design", "Design.jpg", "Ideas take shape, sweated down to the last detail."),
  step("04", "Build", "Build.jpg", "Clean code that makes the hard parts feel simple."),
  // TODO: swap for /assets/Animate.jpg once that image is added to /public/assets.
  step("05", "Animate", "18.jpg", "Motion that brings every frame to life."),
  step("06", "Launch", "Launch.jpg", "Shipped with care, tested to hold up."),
  step("07", "Grow", "Grow.jpg", "We stay close, measure, and keep improving."),
];

export const values = [
  { title: "Craft over volume", body: "We take on fewer projects so each one gets the attention it deserves." },
  { title: "Evidence over opinion", body: "Prototype, test, measure. Taste matters, and so do the numbers." },
  { title: "Accessible by default", body: "Beautiful work that only some people can use is unfinished work." },
  { title: "One team", body: "Clients, designers and engineers share the same room, the same tools and the same goals." },
];
