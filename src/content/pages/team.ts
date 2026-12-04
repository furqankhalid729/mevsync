import { picsum, type Img } from "./types";

export interface Person {
  name: string;
  role: string;
  /** One short line under the name on cards. */
  tagline: string;
  image: Img;
}

const p = (name: string, role: string, seed: string, tagline: string): Person => ({
  name,
  role,
  tagline,
  image: picsum(seed, 800, 1000, `Portrait placeholder of ${name}`),
});

export const team: Person[] = [
  p("Ava Mercer", "Founder, Creative Director", "team-ava", "Always chasing the next good idea."),
  p("Noor Rahman", "Head of Strategy", "team-noor", "Turns questions into direction."),
  p("Diego Fuentes", "Design Lead", "team-diego", "Sweats the details so you don't."),
  p("Mei Tanaka", "Engineering Lead", "team-mei", "Makes the hard parts feel simple."),
  p("Jonas Bauer", "Motion Designer", "team-jonas", "Brings every frame to life."),
  p("Zainab Okafor", "Producer", "team-zainab", "Keeps every project on track."),
  p("Leo Martins", "Senior Developer", "team-leo", "Ships it, then makes it faster."),
  p("Priya Nair", "Copy Chief", "team-priya", "Finds the right word, every time."),
];

export const values = [
  { title: "Craft over volume", body: "We take on fewer projects so each one gets the attention it deserves." },
  { title: "Evidence over opinion", body: "Prototype, test, measure. Taste matters, and so do the numbers." },
  { title: "Accessible by default", body: "Beautiful work that only some people can use is unfinished work." },
  { title: "One team", body: "Clients, designers and engineers share the same room, the same tools and the same goals." },
];
