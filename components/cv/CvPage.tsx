/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";
import { buttonClass, Eyebrow, GlyphDivider } from "@/components/ui";
import { about, cvHeader, education, hoard, portrait, roles, sections, skills, stats } from "@/data/cv";
import DownloadCvButton from "./DownloadCvButton";
import OnThisPage from "./OnThisPage";
import "./cv.css";

/** Both themes use the cream-on-ink button here (Figma "Button / Download CV", 278:11824). */
const inkButton = buttonClass("primary", "!bg-ink !text-surface min-w-[170px]");

const card =
  "cv-card relative overflow-hidden rounded-[4px] border border-gold/45 bg-surface shadow-[0_8px_18px_rgba(13,26,51,0.08)] dark:shadow-[0_8px_18px_rgba(5,5,20,0.30)]";

/** 3px gold edge: a short tab on mobile, the full card height from md. */
function GoldEdge() {
  return <span aria-hidden className="absolute left-0 top-0 h-[42px] w-[3px] bg-gold md:h-full" />;
}

function SectionHead({ index, title, id }: { index: number; title: string; id: string }) {
  return (
    <>
      <p className="font-mono text-[11px] leading-[1.45] tracking-[1.54px] text-gold md:text-[12px] md:leading-none md:tracking-[1.68px]">
        {String(index).padStart(2, "0")} · {title.toUpperCase()}
      </p>
      <h2
        id={`${id}-title`}
        className="cv-section-title mt-[14px] font-serif text-[36px] italic leading-[1.15] text-ink md:mt-[10px] md:text-[44px] md:leading-[1.3]"
      >
        {title}
      </h2>
    </>
  );
}

function Section({ id, index, title, children, rule = true }: { id: string; index: number; title: string; children: ReactNode; rule?: boolean }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`scroll-mt-24 ${rule ? "mt-[14px] md:mt-[40px] md:border-t md:border-gold/35 md:pt-[39px]" : ""}`}
    >
      <SectionHead index={index} title={title} id={id} />
      {children}
    </section>
  );
}

/** Polaroid portrait (Figma 285:12337): cream card tilted 2°, tape on top. */
function Polaroid({ className = "" }: { className?: string }) {
  return (
    <figure
      className={`relative h-[330px] w-[260px] rotate-2 border border-gold/35 bg-[#fbf7ef] [filter:drop-shadow(0_10px_11px_rgba(23,51,74,0.22))] ${className}`}
    >
      <img
        src={portrait.src}
        alt={portrait.alt}
        width={228}
        height={262}
        className="absolute left-[15px] top-[15px] h-[262px] w-[228px] object-cover"
      />
      <figcaption className="absolute inset-x-0 top-[289px] text-center font-serif text-[20px] italic leading-[26px] text-[#17324a]">
        {portrait.caption}
      </figcaption>
      <span aria-hidden className="absolute left-[85px] top-[-9px] h-[22px] w-[86px] rotate-3 bg-[#b8791a]/35" />
    </figure>
  );
}

/** CV (Figma 278:11794 / 285:12714, mobile 345:41091 / 345:41218). */
export default function CvPage() {
  return (
    <div className="cv-page">
      {/* ---------------- Hero ---------------- */}
      <section aria-labelledby="cv-name" className="cv-hero relative overflow-x-clip px-5 pt-[24px] text-center md:px-10 md:pt-[71px]">
        <span
          aria-hidden
          data-print-hide
          className="pointer-events-none absolute left-1/2 top-[-64px] hidden -translate-x-1/2 select-none whitespace-nowrap font-serif text-[400px] italic leading-[522px] text-gold/[0.05] md:block"
        >
          {cvHeader.numeral}
        </span>
        <div className="relative flex flex-col items-center">
          <Eyebrow className="leading-[19px] md:leading-[13px]">{cvHeader.kicker}</Eyebrow>
          <GlyphDivider className="mt-[14px] md:mt-[21px]" />
          <h1
            id="cv-name"
            className="cv-name mt-[14px] font-serif text-[52px] italic leading-[1.15] text-ink md:mt-[18px] md:text-[96px] md:leading-[1.05]"
          >
            {cvHeader.name}
          </h1>
          <p className="cv-subtitle mt-[14px] font-serif text-[22px] italic leading-[1.45] text-gold md:mt-[8px] md:text-[28px] md:leading-[1.3]">
            {cvHeader.subtitle}
          </p>

          <div data-print-hide className="mt-[14px] flex flex-col items-center gap-[14px] md:mt-[36px] md:flex-row md:gap-[90px]">
            <DownloadCvButton label={cvHeader.downloadLabel} className={inkButton} />
            <a href="#contact" className={inkButton}>
              {cvHeader.messageLabel}
            </a>
          </div>

          <div className="mt-[14px] flex flex-wrap items-center justify-center gap-x-[14px] gap-y-2 md:mt-[33px]">
            <p
              data-print-hide
              className="flex items-center gap-[8px] rounded-[20px] border border-gold/50 bg-surface px-[14px] py-[7px] font-mono text-[12px] leading-none tracking-[1.2px] text-ink"
            >
              <img src="/figma/cv/status-dot.svg" alt="" width={8} height={8} className="size-[8px]" />
              {cvHeader.status}
            </p>
            <p className="font-mono text-[12px] leading-none tracking-[1.2px] text-muted">{cvHeader.location}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1160px] px-5 md:px-10 lg:px-5">
        {/* ---------------- At a glance ---------------- */}
        <Reveal className="mt-[14px] md:mt-[30px]">
          <dl
            data-print-hide
            className="grid grid-cols-2 gap-y-[14px] rounded-[4px] border border-gold/40 bg-surface py-[14px] [filter:drop-shadow(0_8px_9px_rgba(13,26,51,0.08))] lg:h-[84px] lg:grid-cols-4 lg:py-0"
          >
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`relative flex flex-col-reverse items-center justify-center text-center before:absolute before:left-0 before:top-1/2 before:h-[52px] before:w-px before:-translate-y-1/2 before:bg-gold/35 ${
                  i % 2 === 1 ? "before:block" : i === 0 ? "before:hidden" : "before:hidden lg:before:block"
                }`}
              >
                <dt className="font-mono text-[11px] leading-none tracking-[1.5px] text-gold lg:-mt-[3px]">{s.label}</dt>
                <dd className="font-serif text-[34px] italic leading-[1.3] text-ink lg:text-[38px]">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* ---------------- Two columns ---------------- */}
        <div className="cv-columns mt-[14px] lg:mt-[76px] lg:grid lg:grid-cols-[271px_minmax(0,1fr)] lg:gap-x-[69px]">
          <aside data-print-hide className="flex flex-col items-center lg:sticky lg:top-[96px] lg:items-start lg:self-start">
            <Polaroid className="lg:ml-[6px] lg:mt-[4px]" />
            <OnThisPage sections={sections} className="mt-[41px] hidden w-[260px] lg:block" />
          </aside>

          <div className="mt-[14px] lg:mt-0">
            <Section id="about" index={1} title="About" rule={false}>
              <div className="mt-[14px] space-y-[14px] font-serif text-[18px] leading-[1.45] text-muted md:mt-[21px] md:space-y-[22px] md:text-[21px] md:leading-[1.5]">
                {about.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Section>

            <Section id="experience" index={2} title="Experience">
              <ol className="mt-[14px] flex flex-col gap-[14px] md:mt-[21px] md:gap-[20px]">
                {roles.map((r, i) => (
                  <li key={`${r.company}-${r.title}`} className="relative">
                    {/* Timeline: a segment per role, joined across the 20px gaps (desktop only). */}
                    <span
                      aria-hidden
                      data-print-hide
                      className={`absolute left-[-26px] hidden w-px bg-gold/60 lg:block ${i === 0 ? "top-1/2" : "-top-[10px]"} ${
                        i === roles.length - 1 ? "bottom-1/2" : "-bottom-[10px]"
                      }`}
                    />
                    <span
                      aria-hidden
                      data-print-hide
                      className={`absolute left-[-31px] top-1/2 hidden size-[11px] -translate-y-1/2 rounded-full border-[1.5px] border-gold lg:block ${
                        i === 0 ? "bg-gold" : "bg-surface"
                      }`}
                    />
                    <Reveal>
                      <article className={`${card} px-[22px] py-[20px] md:min-h-[130px] md:pb-[15px] md:pl-[27px] md:pr-[27px] md:pt-[23px]`}>
                        <GoldEdge />
                        <p className="font-mono text-[11px] leading-[1.45] tracking-[1.32px] text-gold md:text-[12px] md:leading-none md:tracking-[1.44px]">
                          {r.period}
                        </p>
                        <h3 className="cv-role-title mt-[10px] font-serif text-[22px] italic leading-[1.45] text-ink md:text-[30px] md:leading-[1.3]">
                          {r.title}
                        </h3>
                        <p className="mt-[10px] font-serif text-[16px] leading-[1.45] text-muted md:mt-[7px] md:text-[18px] md:leading-[1.3]">
                          {r.company}
                          {r.detail && ` · ${r.detail}`}
                        </p>
                      </article>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="education" index={3} title="Education">
              <ul className="mt-[14px] grid gap-[14px] md:mt-[21px] md:grid-cols-2 md:gap-[24px]">
                {education.map((e) => (
                  <li key={e.title}>
                    <Reveal>
                      <article className={`${card} px-[22px] py-[20px] md:min-h-[120px] md:pb-[15px] md:pl-[27px] md:pr-[20px] md:pt-[19px]`}>
                        <GoldEdge />
                        <p className="font-mono text-[11px] leading-[1.45] tracking-[1.32px] text-gold md:text-[12px] md:leading-none md:tracking-[1.44px]">
                          {e.kind}
                        </p>
                        <h3 className="cv-role-title mt-[10px] font-serif text-[18px] italic leading-[1.45] text-ink md:mt-[8px] md:text-[26px] md:leading-[1.3]">
                          {e.title}
                        </h3>
                        <p className="mt-[10px] font-serif text-[16px] leading-[1.45] text-muted md:mt-[8px] md:text-[18px] md:leading-[1.3]">
                          {e.place}
                        </p>
                      </article>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="skills" index={4} title="Skills">
              <ul className="mt-[14px] flex flex-wrap gap-[8px] md:mt-[21px] md:gap-[12px]">
                {skills.map((s) => (
                  <li
                    key={s}
                    className="border border-gold/70 px-[16px] py-[9px] font-mono text-[12px] leading-[14px] tracking-[1.2px] text-gold"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        </div>

        {/* ---------------- The hoard ---------------- */}
        <Reveal className="mt-[14px] pb-[64px] md:mt-[80px] md:pb-[80px]" >
          <aside
            data-print-hide
            aria-labelledby="cv-hoard-title"
            className={`${card} flex flex-col items-start gap-[10px] px-[22px] py-[20px] lg:min-h-[170px] lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:pb-[36px] lg:pl-[39px] lg:pr-[65px] lg:pt-[33px]`}
          >
            <GoldEdge />
            <div>
              <p className="font-mono text-[13px] leading-[1.45] tracking-[1.82px] text-gold lg:leading-none">{hoard.kicker}</p>
              <h2
                id="cv-hoard-title"
                className="mt-[10px] font-serif text-[28px] italic leading-[1.45] text-ink md:text-[40px] md:leading-[1.3] lg:mt-[15px] lg:text-[48px]"
              >
                {hoard.title}
              </h2>
            </div>
            <Link href={hoard.href} className={buttonClass("primary", "!bg-ink !text-surface lg:-mt-[3px]")}>
              {hoard.cta}
            </Link>
          </aside>
        </Reveal>
      </div>
    </div>
  );
}
