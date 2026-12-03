import { picsum, type Img } from "./types";

export interface Person {
  name: string;
  role: string;
  image: Img;
}

const p = (name: string, role: string, seed: string): Person => ({
  name,
  role,
  image: picsum(seed, 800, 1000, `Portrait placeholder of ${name}`),
});

export const team: Person[] = [
  p("Ava Mercer", "Founder, Creative Director", "team-ava"),
  p("Noor Rahman", "Head of Strategy", "team-noor"),
  p("Diego Fuentes", "Design Lead", "team-diego"),
  p("Mei Tanaka", "Engineering Lead", "team-mei"),
  p("Jonas Bauer", "Motion Designer", "team-jonas"),
  p("Zainab Okafor", "Producer", "team-zainab"),
  p("Leo Martins", "Senior Developer", "team-leo"),
  p("Priya Nair", "Copy Chief", "team-priya"),
];

export const values = [
  { title: "Craft over volume", body: "We take on fewer projects so each one gets the attention it deserves." },
  { title: "Evidence over opinion", body: "Prototype, test, measure. Taste matters, and so do the numbers." },
  { title: "Accessible by default", body: "Beautiful work that only some people can use is unfinished work." },
  { title: "One team", body: "Clients, designers and engineers share the same room, the same tools and the same goals." },
];
