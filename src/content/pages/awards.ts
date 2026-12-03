export interface AwardOrg {
  org: string;
  count: number;
  items: { year: string; title: string; project: string }[];
}

export const awardOrgs: AwardOrg[] = [
  {
    org: "Design Atlas",
    count: 4,
    items: [
      { year: "2025", title: "Site of the Day", project: "Northwind" },
      { year: "2025", title: "Honorable Mention", project: "Kite Commerce" },
      { year: "2024", title: "Site of the Month", project: "Helio Bank" },
      { year: "2023", title: "Site of the Day", project: "Lumen Museum" },
    ],
  },
  {
    org: "Pixel Prize",
    count: 3,
    items: [
      { year: "2025", title: "Gold, Digital Product", project: "Aurora Labs" },
      { year: "2024", title: "Silver, Branding", project: "Verde Energy" },
      { year: "2023", title: "Bronze, Experience", project: "Lumen Museum" },
    ],
  },
  {
    org: "Interface Awards",
    count: 3,
    items: [
      { year: "2025", title: "Best Mobile App", project: "Orbit Mobility" },
      { year: "2024", title: "Best Fintech UX", project: "Helio Bank" },
      { year: "2023", title: "Rising Studio", project: "Mevsync" },
    ],
  },
  {
    org: "Brand Guild",
    count: 2,
    items: [
      { year: "2024", title: "Grand Prix, Identity", project: "Verde Energy" },
      { year: "2023", title: "Shortlist, Packaging", project: "Sprout Foods" },
    ],
  },
];
