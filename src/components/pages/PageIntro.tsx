import { SectionHeading } from "@/components/sections/SectionHeading";

interface PageIntroProps {
  id?: string;
  title: string;
  subtitle?: string;
  children?: string;
  tone?: "light" | "dark";
  /** h1 when it opens the page. */
  as?: "h1" | "h2";
}

/**
 * Regular-weight "Title. subtitle" heading with a centred intro paragraph,
 * shared by the inner pages (services, impact, FAQs).
 */
export function PageIntro({ id, title, subtitle, children, tone = "dark", as = "h2" }: PageIntroProps) {
  const dark = tone === "dark";
  return (
    <div id={id} className="mx-auto max-w-[1120px] text-center">
      <SectionHeading
        as={as}
        title={title}
        subtitle={subtitle}
        tone={tone}
        className="text-[clamp(2.75rem,6.4vw,6.75rem)]! leading-[0.92]! font-normal! tracking-[-0.05em]"
        subtitleClassName={dark ? "text-[#4a4a4a]" : "text-[#cfcfcf]"}
      />
      {children ? (
        <p className={`text-body-md mx-auto mt-8 max-w-[640px] ${dark ? "text-white" : "text-black"}`}>
          {children}
        </p>
      ) : null}
    </div>
  );
}
