/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { buttonClass } from "@/components/ui";
import { allProjects, caseSections, getNextProject, type Project } from "@/data/treasure";
import MarkVisited from "./MarkVisited";
import MockupStage from "./MockupStage";
import { Chip, Fog, GoldDivider, WaxSeal } from "./parts";
import "./treasure.css";

/**
 * Case-study template shared by all six treasures.
 * Figma (light / dark): 01 276:7760 / 277:9694 · 02 276:10380 / 277:12884 · 03 276:11128 / 277:13910 ·
 * 04 276:13210 / 277:17228 · 05 276:12270 / 277:15956 · 06 276:11800 / 277:14860.
 * Mobile: 343:29114 … 343:43508. Everything that differs between studies lives in data/treasure.ts.
 */

const metaLabels = [
  ["role", "ROLE"],
  ["platform", "PLATFORM"],
  ["deliverables", "DELIVERABLES"],
  ["tools", "TOOLS"],
] as const;

/** Literal classes so Tailwind can see them. */
const screenCols: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

const stagePanel = "bg-[#d3e7f1] dark:bg-[#211f45]";

export default function CaseStudy({ project }: { project: Project }) {
  const next = getNextProject(project.slug);

  return (
    <div className="relative overflow-x-clip">
      <MarkVisited slug={project.slug} />
      <Fog />

      {/* ------------------------------------------------------------ Header */}
      <header className="relative px-5 pb-[6px] pt-[28px] md:px-10 md:pb-0 md:pt-[70px]">
        <p
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-65px] hidden -translate-x-1/2 select-none font-serif text-[420px] italic leading-[1.3] text-gold/5 md:block"
        >
          {project.number}
        </p>

        <div className="relative mx-auto flex max-w-[1120px] flex-col items-center text-center">
          <p className="font-mono text-[12px] uppercase leading-[1.45] tracking-[1.68px] text-gold md:text-[13px] md:leading-normal md:tracking-[1.82px]">
            {project.eyebrow}
          </p>
          <GoldDivider className="mt-[12px] md:mt-[21px]" />
          <h1 className="mt-[12px] font-serif text-[56px] italic leading-[1.15] text-ink md:mt-[18px] md:text-[80px] md:leading-[1.05] lg:text-[104px]">
            {project.title}
          </h1>
          <p className="mt-[12px] font-serif text-[22px] italic leading-[1.45] text-gold md:mt-[6px] md:text-[28px] md:leading-normal">
            {project.tagline}
          </p>

          <dl className="mt-[12px] grid w-full grid-cols-2 gap-[16px] text-left md:mt-[44px] md:grid-cols-4 md:gap-x-[20px] md:border-y md:border-gold/40 md:pb-[34px] md:pt-[18px]">
            {metaLabels.map(([key, label]) => (
              <div key={key} className="flex flex-col gap-[4px] md:gap-[10px]">
                <dt className="font-mono text-[11px] tracking-[1.1px] text-muted md:text-[12px] md:tracking-[1.2px]">{label}</dt>
                <dd className="font-serif text-[15px] leading-[1.45] text-ink md:text-[20px] md:leading-[1.3]">
                  {project.meta[key]}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* ------------------------------------------------- On this page pills */}
      <nav aria-label="On this page" className="md:mt-[22px]">
        <ul className="no-scrollbar flex gap-[8px] overflow-x-auto px-5 py-[6px] md:flex-wrap md:justify-center md:gap-[10px] md:overflow-visible md:px-10 md:py-0">
          {caseSections.map((s) => (
            <li key={s.id} className="shrink-0">
              <Chip href={`#${s.id}`} number={s.number} label={s.label} />
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-auto w-full max-w-[1160px] px-5 md:px-10 xl:px-5">
        {/* ------------------------------------------------------- Hero panel */}
        <figure className="relative mt-[20px] md:mt-[60px]">
          <div className={`relative aspect-[2/1] overflow-hidden rounded-[1.25px] border border-gold/45 md:rounded-[4px] ${stagePanel}`}>
            <span aria-hidden className="pointer-events-none absolute inset-0">
              <img src="/figma/treasure/arc-3-light.svg" alt="" className="absolute max-w-none dark:hidden" style={arc(-40, -320, 1200)} />
              <img src="/figma/treasure/arc-3-dark.svg" alt="" className="absolute hidden max-w-none dark:block" style={arc(-40, -320, 1200)} />
              <img src="/figma/treasure/arc-2-light.png" alt="" className="absolute max-w-none dark:hidden" style={arc(130, -150, 860)} />
              <img src="/figma/treasure/arc-2-dark.png" alt="" className="absolute hidden max-w-none dark:block" style={arc(130, -150, 860)} />
              <img src="/figma/treasure/arc-1-light.svg" alt="" className="absolute max-w-none dark:hidden" style={arc(300, 20, 520)} />
              <img src="/figma/treasure/arc-1-dark.svg" alt="" className="absolute hidden max-w-none dark:block" style={arc(300, 20, 520)} />
            </span>

            <MockupStage {...project.hero} maxWidth={1120} priority />

            {/* Corner brackets */}
            <span aria-hidden className="pointer-events-none absolute inset-[2.86%_1.43%]">
              {(["left-0 top-0", "right-0 top-0", "bottom-0 left-0", "bottom-0 right-0"] as const).map((pos) => (
                <span key={pos} className={`absolute ${pos} h-[4.92%] w-[2.39%]`}>
                  <span className={`absolute ${pos} h-px w-full bg-gold/80 md:h-[2px]`} />
                  <span className={`absolute ${pos} h-full w-px bg-gold/80 md:w-[2px]`} />
                </span>
              ))}
            </span>
          </div>
          <figcaption className="mt-[8px] font-mono text-[10px] tracking-[1px] text-muted md:absolute md:bottom-[6%] md:left-[3.13%] md:mt-0 md:text-[11px] md:tracking-[1.5px]">
            {project.heroCaption}
          </figcaption>
        </figure>

        {/* ---------------------------------------------------- Problem / goal */}
        <div className="mt-[20px] grid gap-[14px] md:mt-[76px] md:grid-cols-2 md:gap-[32px] xl:-mx-[24px]">
          {(
            [
              ["problem", "The problem", project.problem],
              ["goal", "The goal", project.goal],
            ] as const
          ).map(([id, title, text]) => (
            <Reveal key={id} className="h-full">
              <section
                id={id}
                aria-labelledby={`${id}-title`}
                className="treasure-anchor relative flex h-full flex-col gap-[8px] overflow-hidden rounded-[4px] border border-gold/35 bg-surface px-[22px] py-[20px] md:min-h-[182px] md:gap-[13px] md:rounded-[6px] md:px-[24px] md:pb-[24px] md:pt-[24px]"
              >
                <span aria-hidden className="absolute left-0 top-0 h-[42px] w-[3px] bg-gold md:h-full" />
                <h2 id={`${id}-title`} className="font-serif text-[28px] italic leading-[1.45] text-ink md:text-[44px] md:leading-[1.3]">
                  {title}
                </h2>
                <p className="font-serif text-[15px] leading-[1.45] text-muted md:text-[20px] md:leading-[1.5]">{text}</p>
              </section>
            </Reveal>
          ))}
        </div>

        {/* ------------------------------------------------------- The voyage */}
        <section id="voyage" aria-labelledby="voyage-title" className="treasure-anchor mt-[34px] md:mt-[112px]">
          <h2 id="voyage-title" className="text-center font-serif text-[30px] italic leading-[1.45] text-ink md:text-[44px] md:leading-[1.3]">
            How the voyage went
          </h2>
          <div className="relative mt-[14px] md:mt-[33px]">
            {/* Dotted route + waypoints between the four steps (desktop row only) */}
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-[41px] hidden h-[10px] lg:block">
              <img src="/figma/treasure/route-light.svg" alt="" className="absolute top-[4.25px] h-[1.5px] max-w-none dark:hidden" style={{ left: "11.7%", width: "76.6%" }} />
              <img src="/figma/treasure/route-dark.svg" alt="" className="absolute top-[4.25px] hidden h-[1.5px] max-w-none dark:block" style={{ left: "11.7%", width: "76.6%" }} />
              {[24.46, 50, 75.54].map((x) => (
                <span key={x} className="absolute top-0 size-[10px] -translate-x-1/2" style={{ left: `${x}%` }}>
                  <img src="/figma/treasure/waypoint-light.svg" alt="" className="size-full dark:hidden" />
                  <img src="/figma/treasure/waypoint-dark.svg" alt="" className="hidden size-full dark:block" />
                </span>
              ))}
            </span>

            <ol className="relative grid gap-[14px] md:grid-cols-2 md:gap-[24px] lg:grid-cols-4">
              {project.steps.map((step, i) => (
                <li key={step.title}>
                  <Reveal delay={i * 80} className="h-full">
                    <div className="relative flex h-full min-h-[230px] flex-col overflow-hidden rounded-[4px] border border-gold/45 bg-surface p-[19px] shadow-[0_8px_18px_#0d1a331a] dark:shadow-[0_8px_18px_#0505144d]">
                      <span aria-hidden className="absolute inset-x-0 top-0 h-[4px] bg-gold" />
                      <WaxSeal number={String(i + 1).padStart(2, "0")} size="sm" />
                      <h3 className="mt-[16px] font-serif text-[30px] italic leading-[1.3] text-ink">{step.title}</h3>
                      <p className="mt-[9px] max-w-[222px] font-serif text-[17px] leading-[1.4] text-muted">{step.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ------------------------------------------------------ The screens */}
        <section id="screens" aria-labelledby="screens-title" className="treasure-anchor mt-[34px] md:mt-[100px]">
          <h2 id="screens-title" className="text-center font-serif text-[30px] italic leading-[1.45] text-ink md:text-[44px] md:leading-[1.3]">
            Screens from the log
          </h2>
          <div className={`mt-[14px] grid gap-[14px] md:mt-[33px] md:gap-[24px] ${screenCols[project.screens.length] ?? "md:grid-cols-3"}`}>
            {project.screens.map((screen, i) => (
              <Reveal key={screen.caption} delay={i * 80}>
                <figure className="flex flex-col gap-[14px]">
                  <div
                    className={`relative w-full overflow-hidden rounded-[5px] border border-gold/35 shadow-[0_8px_18px_#0d1a3329] md:rounded-[8px] md:shadow-[0_12px_28px_#0d1a3329] dark:shadow-[0_12px_28px_#05051459] ${stagePanel}`}
                    style={{ aspectRatio: `${project.screenWidth} / 460` }}
                  >
                    <MockupStage items={[screen.item]} width={project.screenWidth} height={460} maxWidth={project.screenWidth} />
                  </div>
                  <figcaption className="font-mono text-[11px] leading-[1.45] tracking-[1.1px] text-muted md:text-[12px] md:leading-normal md:tracking-[1.2px]">
                    {screen.caption}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ----------------------------------------------------- The treasure */}
        <Reveal>
          <section
            id="treasure"
            aria-labelledby="treasure-title"
            className="treasure-anchor relative mt-[34px] flex flex-col gap-[8px] overflow-hidden rounded-[4px] border border-gold/45 bg-surface py-[20px] pl-[26px] pr-[22px] md:mt-[54px] md:min-h-[190px] md:gap-[19px] md:rounded-none md:px-[40px] md:pb-[38px] md:pt-[34px]"
          >
            <span aria-hidden className="absolute left-0 top-0 h-[42px] w-[3px] bg-gold md:h-full md:w-[4px]" />
            <span
              aria-hidden
              className="pointer-events-none absolute right-[53px] top-[-5px] hidden select-none font-serif text-[170px] italic leading-[1.3] text-gold/15 md:block"
            >
              “
            </span>
            <h2
              id="treasure-title"
              className="font-mono text-[11px] leading-[1.45] tracking-[1.54px] text-gold md:text-[13px] md:leading-normal md:tracking-[1.82px]"
            >
              THE TREASURE
            </h2>
            <p className="relative max-w-[1040px] font-serif text-[21px] italic leading-[1.45] text-ink md:text-[34px] md:leading-[1.25]">
              {project.treasure}
            </p>
          </section>
        </Reveal>

        {/* -------------------------------------------- Hoard index (switcher) */}
        <nav aria-label="All treasure" className="mt-[34px] md:mt-[23px]">
          <ul className="flex flex-wrap gap-[8px] md:justify-center md:gap-[10px]">
            {allProjects.map((p) => (
              <li key={p.slug}>
                <Chip
                  href={`/treasure/${p.slug}`}
                  number={p.number}
                  label={p.short}
                  active={p.slug === project.slug}
                  ariaCurrent={p.slug === project.slug ? "page" : undefined}
                />
              </li>
            ))}
          </ul>
        </nav>

        {/* ---------------------------------------------------- Next treasure */}
        <section
          aria-labelledby="next-title"
          className="mt-[28px] flex flex-col items-start gap-[10px] rounded-[4px] border border-gold/45 bg-surface px-[22px] py-[20px] md:mt-[29px] md:min-h-[170px] md:flex-row md:items-center md:justify-between md:gap-6 md:rounded-none md:px-[40px] md:py-[34px]"
        >
          <div className="flex flex-col gap-[10px] md:gap-[15px]">
            <p className="font-mono text-[11px] leading-[1.45] tracking-[1.54px] text-gold md:text-[13px] md:leading-normal md:tracking-[1.82px]">
              NEXT TREASURE · {next.number}
            </p>
            <h2 id="next-title" className="font-serif text-[34px] italic leading-[1.15] text-ink md:text-[56px] md:leading-[1.3]">
              {next.title}
            </h2>
          </div>
          <Link href={`/treasure/${next.slug}`} className={buttonClass("primary", "!bg-ink !text-btn-fg")} aria-label={`View case study: ${next.title}`}>
            View case study →
          </Link>
        </section>

        <p className="py-[20px] text-center md:pb-[64px] md:pt-[60px]">
          <Link
            href="/treasure"
            className="font-mono text-[14px] leading-[1.45] text-ink transition-colors hover:text-gold md:text-[16px] md:leading-normal"
          >
            ← Back to all treasure
          </Link>
        </p>
      </div>
    </div>
  );
}

/** Log-pose arc circles: Figma x / y / size inside the 1120 × 560 hero, as percentages. */
function arc(x: number, y: number, size: number) {
  return {
    left: `${(x / 1120) * 100}%`,
    top: `${(y / 560) * 100}%`,
    width: `${(size / 1120) * 100}%`,
    height: "auto",
  } as const;
}
