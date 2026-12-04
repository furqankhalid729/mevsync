import type { Img } from "@/types/content";

export interface Service {
  id: string;
  number: string;
  title: string;
  summary: string;
  /** Short line in brackets on "more services" cards. */
  tagline: string;
  description: string;
  offerings: string[];
  /** Slideshow on the services page (placeholders). */
  images: Img[];
}

const shots = (id: string, title: string): Img[] =>
  [1, 2, 3].map((n) => ({
    src: `https://picsum.photos/seed/service-${id}-${n}/1200/1000`,
    alt: `Placeholder ${title} project, image ${n} of 3`,
    width: 1200,
    height: 1000,
  }));

export const services: Service[] = [
  {
    id: "branding",
    number: "01",
    title: "Branding",
    summary: "Identities with a point of view.",
    tagline: "Build what makes you distinct.",
    description: "We build brands from the inside out: positioning, naming, verbal and visual identity, and the systems that keep them coherent as you grow.",
    offerings: ["Strategy and positioning", "Naming and verbal identity", "Visual identity and motion", "Brand systems and guidelines"],
    images: shots("branding", "Branding"),
  },
  {
    id: "digital",
    number: "02",
    title: "Digital",
    summary: "Websites and products that perform.",
    tagline: "Make digital feel simple.",
    description: "Design and engineering in one team. We ship fast, accessible, measurable digital experiences, from marketing sites to full product platforms.",
    offerings: ["Websites and web apps", "Product design and UX", "Design systems", "Performance and accessibility"],
    images: shots("digital", "Digital"),
  },
  {
    id: "labs",
    number: "03",
    title: "Labs",
    summary: "Experiments with real stakes.",
    tagline: "Bring ideas to life.",
    description: "A small, senior group exploring spatial, generative and interactive work. Labs de-risk big ideas with prototypes you can click, scroll and feel.",
    offerings: ["Interactive and WebGL experiences", "Generative systems", "Rapid prototypes", "Emerging tech research"],
    images: shots("labs", "Labs"),
  },
  {
    id: "boost",
    number: "04",
    title: "Boost",
    summary: "Embedded capacity, on demand.",
    tagline: "Keep getting better.",
    description: "Plug senior designers and engineers into your team for a quarter or a year. Boost keeps momentum high without the cost of a full hiring cycle.",
    offerings: ["Embedded design squads", "Frontend engineering", "Growth experiments", "Team coaching and rituals"],
    images: shots("boost", "Boost"),
  },
];
