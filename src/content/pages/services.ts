export interface Service {
  id: string;
  number: string;
  title: string;
  summary: string;
  description: string;
  offerings: string[];
}

export const services: Service[] = [
  {
    id: "branding",
    number: "01",
    title: "Branding",
    summary: "Identities with a point of view.",
    description: "We build brands from the inside out: positioning, naming, verbal and visual identity, and the systems that keep them coherent as you grow.",
    offerings: ["Strategy and positioning", "Naming and verbal identity", "Visual identity and motion", "Brand systems and guidelines"],
  },
  {
    id: "digital",
    number: "02",
    title: "Digital",
    summary: "Websites and products that perform.",
    description: "Design and engineering in one team. We ship fast, accessible, measurable digital experiences, from marketing sites to full product platforms.",
    offerings: ["Websites and web apps", "Product design and UX", "Design systems", "Performance and accessibility"],
  },
  {
    id: "labs",
    number: "03",
    title: "Labs",
    summary: "Experiments with real stakes.",
    description: "A small, senior group exploring spatial, generative and interactive work. Labs de-risk big ideas with prototypes you can click, scroll and feel.",
    offerings: ["Interactive and WebGL experiences", "Generative systems", "Rapid prototypes", "Emerging tech research"],
  },
  {
    id: "boost",
    number: "04",
    title: "Boost",
    summary: "Embedded capacity, on demand.",
    description: "Plug senior designers and engineers into your team for a quarter or a year. Boost keeps momentum high without the cost of a full hiring cycle.",
    offerings: ["Embedded design squads", "Frontend engineering", "Growth experiments", "Team coaching and rituals"],
  },
];
