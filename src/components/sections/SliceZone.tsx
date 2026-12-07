import type { Slice } from "@/types/content";
import { HeroDisplay } from "./HeroDisplay";
import { ShowreelScale } from "./ShowreelScale";
import { StatementScene } from "./StatementScene";
import { LogoMarquee } from "./LogoMarquee";
import { StatsMarquee } from "./StatsMarquee";
import { AwardsMarquee } from "./AwardsMarquee";
import { WorkGrid } from "./WorkGrid";
import { InsightsGrid } from "./InsightsGrid";
import { LeaderVoices } from "./LeaderVoices";
import { PeopleGallery } from "./PeopleGallery";
import { Spacer } from "./Spacer";
import { ScrollAnchor } from "./ScrollAnchor";

function renderSlice(slice: Slice) {
  switch (slice.type) {
    case "display_text":
      switch (slice.variant) {
        case "hero":
          return <HeroDisplay data={slice.data} />;
        case "showreel":
          return <ShowreelScale data={slice.data} />;
        case "statement":
          return <StatementScene data={slice.data} />;
      }
      return null;
    case "marquee":
      switch (slice.variant) {
        case "logos":
          return <LogoMarquee title={slice.title} items={slice.items} />;
        case "stats":
          return <StatsMarquee title={slice.title} items={slice.items} />;
        case "awards":
          return <AwardsMarquee title={slice.title} items={slice.items} />;
      }
      return null;
    case "card_grid":
      return (
        <WorkGrid title={slice.title} subtitle={slice.subtitle} cards={slice.cards} cta={slice.cta} />
      );
    case "card_grid_small":
      return (
        <InsightsGrid title={slice.title} subtitle={slice.subtitle} cards={slice.cards} cta={slice.cta} />
      );
    case "leader_voices":
      return <LeaderVoices title={slice.title} subtitle={slice.subtitle} voices={slice.voices} />;
    case "inspired_by_people":
      return (
        <PeopleGallery
          title={slice.title}
          subtitle={slice.subtitle}
          locations={slice.locations}
          body={slice.body}
          cta={slice.cta}
        />
      );
    case "vertical_spacing":
      return <Spacer size={slice.size} />;
    case "scroll_anchor":
      return <ScrollAnchor id={slice.id} />;
  }
}

export function SliceZone({ slices }: { slices: Slice[] }) {
  return (
    <>
      {slices.map((slice, i) => (
        <div key={i} data-slice-type={slice.type}>
          {renderSlice(slice)}
        </div>
      ))}
    </>
  );
}
