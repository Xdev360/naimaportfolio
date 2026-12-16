/* eslint-disable @next/next/no-img-element */
import type { Experiment } from "@/data/playdeck";
import ColourClashMockup from "./ColourClashMockup";
import ExperimentAction from "./ExperimentAction";

/** Card chrome shared with the featured game (Figma "Exp. 00X", 352×440 at 1440). */
export const playdeckCard =
  "relative overflow-hidden rounded-[4px] border border-gold/45 bg-surface shadow-[0_10px_22px_rgba(13,26,51,0.10)] dark:shadow-[0_10px_22px_rgba(5,5,20,0.30)]";

export function GoldTop() {
  return <span aria-hidden className="absolute inset-x-0 top-0 h-[4px] bg-gold" />;
}

/** Handwritten sticky note on the thumbnail — same cream paper in both islands. */
function StickyTag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-block rotate-3 whitespace-nowrap border border-[#b8791a]/70 bg-[#fbf7ef] px-[10px] py-[5px] font-mono text-[12px] leading-none text-[#b8791a] ${className}`}
    >
      {children}
    </span>
  );
}

export default function ExperimentCard({ exp }: { exp: Experiment }) {
  const titleId = `exp-${exp.no}-title`;

  return (
    <article
      id={`exp-${exp.no}`}
      aria-labelledby={titleId}
      className={`${playdeckCard} flex w-full scroll-mt-28 flex-col md:min-h-[440px]`}
    >
      <GoldTop />

      <div className="px-[22px] pt-[20px] md:px-[15px] md:pt-[15px]">
        <div className="relative">
          {exp.preview.kind === "colour-clash" ? (
            <ColourClashMockup variant="card" />
          ) : (
            <>
              <img
                src={exp.preview.light}
                alt={exp.preview.alt}
                width={320}
                height={190}
                loading="lazy"
                className={`block aspect-[320/190] w-full object-cover ${exp.preview.dark ? "dark:hidden" : ""}`}
              />
              {exp.preview.dark && (
                <img
                  src={exp.preview.dark}
                  alt={exp.preview.alt}
                  width={320}
                  height={190}
                  loading="lazy"
                  className="hidden aspect-[320/190] w-full object-cover dark:block"
                />
              )}
            </>
          )}
          <StickyTag className="mt-[10px] origin-left md:absolute md:-bottom-[15px] md:right-[7px] md:mt-0 md:origin-center">
            {exp.tag}
          </StickyTag>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-[23px] pb-[20px] pt-[10px] md:pb-[11px] md:pt-[20px]">
        <p className="font-mono text-[11px] leading-[1.45] tracking-[1.54px] text-gold md:text-[12px] md:leading-none md:tracking-[1.68px]">
          EXP. {exp.no}
        </p>
        <h3
          id={titleId}
          className="mt-[10px] font-serif text-[22px] italic leading-[1.45] text-ink md:mt-[8px] md:text-[32px] md:leading-[1.3]"
        >
          {exp.title}
        </h3>
        <p className="mt-[10px] font-serif text-[16px] leading-[1.45] text-muted md:mt-[8px] md:text-[17px] md:leading-[1.4]">
          {exp.description}
        </p>

        <div className="mt-[10px] flex flex-col gap-[10px] md:mt-auto md:flex-row md:items-end md:justify-between md:gap-4 md:border-t md:border-gold/30 md:pt-[13px]">
          <div className="flex flex-col gap-[10px] md:gap-[3px]">
            <p className="font-mono text-[11px] leading-[1.45] tracking-[1.1px] text-muted md:leading-none">MADE WITH</p>
            <p className="font-serif text-[16px] leading-[1.45] text-ink md:text-[17px] md:leading-[1.3]">{exp.madeWith}</p>
          </div>
          <ExperimentAction
            action={exp.action}
            label={exp.cta}
            describedBy={titleId}
            className="self-start text-[13px] leading-[1.45] md:mb-[4px] md:self-auto md:text-[15px] md:leading-none"
          />
        </div>
      </div>
    </article>
  );
}
