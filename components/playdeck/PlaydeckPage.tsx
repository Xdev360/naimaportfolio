import Link from "next/link";
import Reveal from "@/components/Reveal";
import { buttonClass, Eyebrow, GlyphDivider } from "@/components/ui";
import { backLink, experiments, featuredGame, ideaCard, playdeckHeader, shelf } from "@/data/playdeck";
import ColourClashMockup from "./ColourClashMockup";
import ExperimentCard, { GoldTop, playdeckCard } from "./ExperimentCard";
import Ticker from "./Ticker";

/** LOG 05 · The Playdeck (Figma 278:11640 / 285:12377, mobile 345:39756 / 345:40430). */
export default function PlaydeckPage() {
  return (
    <>
      {/* ---------------- Header ---------------- */}
      <header className="relative overflow-x-clip px-5 pt-[24px] text-center md:px-10 md:pt-[71px]">
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-64px] hidden -translate-x-1/2 select-none whitespace-nowrap font-serif text-[420px] italic leading-[548px] text-gold/[0.05] md:block"
        >
          {playdeckHeader.numeral}
        </span>
        <div className="relative flex flex-col items-center">
          <Eyebrow className="leading-[19px] md:leading-[13px]">{playdeckHeader.log}</Eyebrow>
          <GlyphDivider className="mt-[14px] md:mt-[21px]" />
          <h1 className="mt-[14px] font-serif text-[52px] italic leading-[1.15] text-ink md:mt-[18px] md:text-[96px] md:leading-[1.05]">
            {playdeckHeader.title}
          </h1>
          <p className="mt-[14px] max-w-[700px] font-serif text-[18px] leading-[1.4] text-muted md:mt-[8px] md:text-[22px]">
            {playdeckHeader.subtitle}
          </p>
          <nav aria-label="Jump to an experiment" className="mt-[15px] hidden md:block">
            <ul className="flex flex-wrap justify-center gap-[10px]">
              {experiments.map((exp) => (
                <li key={exp.no}>
                  <a
                    href={`#exp-${exp.no}`}
                    className="flex items-center gap-[8px] rounded-[20px] border border-gold/50 px-[14px] py-[7px] transition-colors hover:bg-gold/10"
                  >
                    <span className="font-mono text-[11px] leading-none tracking-[1px] text-gold">{exp.no}</span>
                    <span className="font-serif text-[17px] italic leading-[22px] text-ink">{exp.chip}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {/* ---------------- Featured game ---------------- */}
      <section aria-labelledby="featured-title" className="mx-auto mt-[14px] max-w-[1160px] px-5 md:mt-[7px] md:px-10 lg:px-5">
        <Reveal>
          <div
            className={`${playdeckCard} flex flex-col gap-[10px] px-[22px] pb-[20px] pt-[20px] lg:min-h-[400px] lg:flex-row lg:items-start lg:justify-between lg:gap-10 lg:pb-[32px] lg:pl-[40px] lg:pr-[40px] xl:pl-[47px] xl:pr-[60px] lg:pt-[43px]`}
          >
            <GoldTop />
            <p className="inline-flex items-center gap-[8px] self-start rounded-[16px] bg-[rgb(var(--gold-text))] px-[12px] py-[6px] font-mono text-[11px] leading-none tracking-[1.5px] text-btn-fg lg:absolute lg:right-[20px] lg:top-[15px]">
              <span aria-hidden className="size-[8px] rounded-full bg-btn-fg" />
              {featuredGame.badge}
            </p>

            <ColourClashMockup variant="featured" className="w-full lg:order-last lg:mt-0 lg:w-[min(470px,46%)] lg:shrink-0" />

            <div className="flex flex-col items-start gap-[10px] lg:max-w-[470px] lg:gap-0 lg:pt-[8px]">
              <p className="font-mono text-[13px] leading-[1.45] tracking-[1.82px] text-gold lg:leading-none">
                {featuredGame.kicker}
              </p>
              <h2
                id="featured-title"
                className="font-serif text-[44px] italic leading-[1.15] text-ink lg:mt-[17px] lg:text-[64px] lg:leading-[1.3] xl:text-[76px]"
              >
                {featuredGame.title}
              </h2>
              <p className="font-serif text-[16px] leading-[1.45] text-muted lg:mt-[5px] lg:text-[20px]">
                {featuredGame.description}
              </p>
              <p className="whitespace-pre font-mono text-[11px] leading-[1.45] tracking-[0.88px] text-muted lg:mt-[38px] lg:text-[12px] lg:leading-none lg:tracking-[0.96px]">
                {`RIGGED IN  ${featuredGame.riggedIn}`}
              </p>
              <Link
                href={featuredGame.href}
                aria-describedby="featured-title"
                className={buttonClass("primary", "!bg-ink !text-surface lg:mt-[24px]")}
              >
                {featuredGame.cta}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------------- Ticker ---------------- */}
      <Ticker className="mt-[19px] hidden md:block" />

      {/* ---------------- The shelf ---------------- */}
      <section aria-labelledby="shelf-title" className="mx-auto mt-[14px] max-w-[1160px] px-5 md:mt-[15px] md:px-10 lg:px-5">
        <p className="text-center font-mono text-[13px] leading-[1.45] tracking-[1.82px] text-gold md:leading-none">
          {shelf.kicker}
        </p>
        <h2
          id="shelf-title"
          className="mt-[14px] text-center font-serif text-[36px] italic leading-[1.15] text-ink md:mt-[15px] md:text-[44px] md:leading-[1.3]"
        >
          {shelf.title}
        </h2>

        <ul className="mt-[14px] grid gap-[14px] md:mt-[21px] md:grid-cols-2 md:gap-[32px] lg:grid-cols-3">
          {experiments.map((exp, i) => (
            <li key={exp.no} className="flex">
              <Reveal delay={(i % 3) * 80} className="flex w-full">
                <ExperimentCard exp={exp} />
              </Reveal>
            </li>
          ))}
          <li className="flex">
            <Reveal delay={160} className="flex w-full">
              <div className="flex w-full flex-col items-center justify-center gap-[10px] border border-gold/70 bg-surface/60 px-[22px] py-[20px] text-center md:min-h-[440px] md:gap-0 md:border-dashed md:px-[32px] md:pb-[60px]">
                <p className="font-mono text-[11px] leading-[1.45] tracking-[1.54px] text-gold md:text-[12px] md:tracking-[1.68px]">
                  {ideaCard.kicker}
                </p>
                <h3 className="font-serif text-[22px] italic leading-[1.45] text-ink md:mt-[12px] md:text-[32px] md:leading-[1.3]">
                  {ideaCard.title}
                </h3>
                <p className="max-w-[256px] font-serif text-[16px] leading-[1.45] text-muted md:mt-[14px] md:text-[17px] md:leading-[1.4]">
                  {ideaCard.description}
                </p>
                <a
                  href={ideaCard.href}
                  className="font-mono text-[13px] leading-[1.45] text-gold underline-offset-4 hover:underline md:mt-[6px] md:text-[15px]"
                >
                  {ideaCard.cta}
                </a>
              </div>
            </Reveal>
          </li>
        </ul>
      </section>

      <div className="pb-[64px] pt-[48px] text-center md:pb-[64px] md:pt-[80px]">
        <Link
          href={backLink.href}
          className="font-mono text-[15px] text-ink underline-offset-4 hover:underline md:text-[16px]"
        >
          {backLink.label}
        </Link>
      </div>
    </>
  );
}
