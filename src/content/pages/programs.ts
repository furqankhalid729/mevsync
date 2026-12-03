export interface Program {
  id: string;
  number: string;
  title: string;
  audience: string;
  summary: string;
  timeline: string;
  gets: string[];
}

export const programs: Program[] = [
  {
    id: "foundation",
    number: "01",
    title: "Foundation",
    audience: "Early-stage teams",
    summary: "Everything a young company needs to look and sound ready.",
    timeline: "6 weeks",
    gets: ["Positioning and naming workshop", "Core identity and logo system", "One-page launch site", "Starter brand guidelines"],
  },
  {
    id: "investor-readiness",
    number: "02",
    title: "Investor Readiness",
    audience: "Pre-raise startups",
    summary: "A story and materials that stand up in the room.",
    timeline: "4 weeks",
    gets: ["Narrative and pitch architecture", "Designed deck and data room visuals", "Founder presentation coaching", "Investor-facing web presence"],
  },
  {
    id: "global-launch",
    number: "03",
    title: "Global Launch",
    audience: "Scaling brands",
    summary: "Enter new markets with a voice that travels.",
    timeline: "12 weeks",
    gets: ["Market and culture audit", "Localised messaging framework", "Multilingual site and templates", "Launch campaign toolkit"],
  },
  {
    id: "digital-reset",
    number: "04",
    title: "Digital Reset",
    audience: "Established companies",
    summary: "Rebuild a tired digital presence without starting from zero.",
    timeline: "10 weeks",
    gets: ["Audit of UX, content and performance", "New design system", "Rebuilt core journeys", "Migration and analytics plan"],
  },
  {
    id: "product-discovery",
    number: "05",
    title: "Product Discovery",
    audience: "Product teams",
    summary: "Find the right thing to build before building it.",
    timeline: "2 weeks",
    gets: ["Customer interviews and synthesis", "Opportunity map and metrics", "Clickable prototype", "Prioritised roadmap"],
  },
];
