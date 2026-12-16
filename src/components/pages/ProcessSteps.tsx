import { ParallaxImage } from "@/components/motion/ParallaxImage";
import type { ProcessStep } from "@/content/pages/process";

/**
 * The process, step by step: large alternating rows (image one side, the step
 * number, title and line on the other), stacking to image-over-text on mobile.
 * The image parallaxes on scroll, matching the work cards.
 */
export function ProcessSteps({ steps }: { steps: ProcessStep[] }) {
  return (
    <ol className="mt-16 flex flex-col gap-20 md:mt-24 md:gap-28">
      {steps.map((s, i) => {
        const imageRight = i % 2 === 1;
        return (
          <li key={s.step} className="grid items-center gap-7 md:grid-cols-2 md:gap-14">
            <div className={imageRight ? "md:order-2" : ""}>
              <ParallaxImage
                src={s.image}
                alt={`${s.title} — ${s.line}`}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="aspect-[4/3] rounded-md"
              />
            </div>
            <div className={imageRight ? "md:order-1" : ""}>
              <p className="text-caption tracking-[0.08em] text-accent-muted uppercase">Step {s.step}</p>
              <h3 className="mt-4 text-heading-xl leading-[0.95] font-medium tracking-[-0.03em] uppercase">
                {s.title}
                <span className="text-accent">.</span>
              </h3>
              <p className="text-body-md mt-5 max-w-[420px] text-white/65">{s.line}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
