/** Impact page stat cards: MEVSYNC's figures, from mevsync.com. */
export interface ImpactStat {
  value: string;
  label: string;
  body: string;
}

export const impactCards: ImpactStat[] = [
  { value: "100+", label: "Projects shipped", body: "Websites, platforms, apps and stores, delivered and supported." },
  { value: "15", label: "Industries", body: "From pharmacies and workwear to call centres and fashion labels." },
  { value: "30+", label: "Specialists", body: "Strategy, design, engineering and marketing in one team." },
  { value: "5", label: "Years of delivery", body: "Five years of building, launching and improving what we ship." },
  { value: "500+", label: "Websites designed", body: "Sites that blend aesthetics with strategy to win the next enquiry." },
  { value: "98%", label: "Client satisfaction", body: "Nearly every client walks away with more than they expected." },
  { value: "90%", label: "Clients return", body: "Most clients come back for new projects and ongoing work." },
  { value: "70%", label: "More engagement", body: "Designs that lift visitor interaction and retention." },
];
