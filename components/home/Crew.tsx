/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import Todo from "@/components/ui/Todo";
import { testimonials, type Testimonial } from "@/data/home";
import { EMAIL } from "@/lib/site";
import CardFire from "./CardFire";
import Chapter from "./Chapter";
import "./poster.css";

const ROTATIONS = [2, -1.5, 1];

function initialsOf(t: Testimonial) {
  if (t.initials) return t.initials;
  return t.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** Vivre card paper (Figma "Vivre card", 410 × 337). */
function VivreCard({ rotate, label, children }: { rotate: number; label: string; children: ReactNode }) {
  return (
    <div
      className="home-vivre relative h-[337px] w-[410px] shrink-0 [filter:drop-shadow(0_16px_13px_#17334a47)] dark:[filter:drop-shadow(0_14px_18px_#fa8c334d)]"
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <div aria-hidden className="absolute inset-[0_0_0.14%_0]">
        <img loading="lazy" src="/figma/home/vivre-paper.svg" alt="" className="block size-full max-w-none" />
      </div>
      <div className="absolute left-[44px] top-[30px] flex w-[322px] flex-col gap-[8px]">
        <div aria-hidden className="flex items-center justify-between">
          <span className="font-serif text-[52px] italic leading-[40px] text-[#b8781a]">“</span>
          <span className="font-mono text-[11px] tracking-[2px] text-[#735433]">{label}</span>
        </div>
        {children}
      </div>
      <CardFire rotate={rotate} />
    </div>
  );
}

/** One mini wanted poster per person who vouches for Naimat. Their quote is the crime. */
function CrewPoster({ rotate, portrait, name, role, crime }: { rotate: number; portrait: ReactNode; name: ReactNode; role: ReactNode; crime: ReactNode }) {
  return (
    <figure className="wp-shadow w-[290px] shrink-0" style={{ transform: `rotate(${rotate}deg)` }}>
      <div className="wp-paper flex min-h-[404px] flex-col items-center px-[22px] pb-[22px] pt-[22px] text-center">
        <p className="wp-wanted text-[42px]" aria-hidden>
          WANTED
        </p>
        <div className="mt-[10px] flex h-[132px] w-full items-center justify-center overflow-hidden border-[2.5px] border-[#3a2412] bg-[#d9c492]">{portrait}</div>
        <figcaption className="mt-[12px] flex flex-col items-center gap-[4px]">
          <span className="font-serif text-[25px] font-medium leading-tight">{name}</span>
          <span className="font-mono text-[12px] leading-[1.35]">{role}</span>
        </figcaption>
        <blockquote className="mt-[12px] w-full border-t border-[#3a2412]/40 pt-[10px] font-serif text-[17px] italic leading-[1.35]">{crime}</blockquote>
      </div>
    </figure>
  );
}

/**
 * Chapter 03 · Word from the crew. Real entries in data/home.ts → testimonials become wanted posters; while
 * there are none, one marked placeholder shows. The empty Vivre card (still burning) is always last.
 */
export default function Crew() {
  return (
    <Chapter id="crew" label="Word from the crew" log="LOG 03" title="Word from the crew" subtitle="What the crews I've sailed with say.">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-center gap-x-[44px] gap-y-[30px] px-5 md:gap-y-[40px]">
        {testimonials.length ? (
          testimonials.map((t, i) => (
            <CrewPoster
              key={t.name + i}
              rotate={ROTATIONS[i % 3]}
              portrait={
                t.photo ? (
                  <img src={t.photo} alt={`Portrait of ${t.name}`} loading="lazy" className="size-full object-cover sepia-[0.3]" />
                ) : (
                  <span aria-hidden className="font-serif text-[64px] italic leading-none">
                    {initialsOf(t)}
                  </span>
                )
              }
              name={t.name}
              role={t.role}
              crime={<p>“{t.quote}”</p>}
            />
          ))
        ) : (
          <CrewPoster
            rotate={-2}
            portrait={
              <span aria-hidden className="font-serif text-[84px] italic leading-none text-[#3a2412]/55">
                ?
              </span>
            }
            name={<Todo>Name</Todo>}
            role={<Todo>Role · company</Todo>}
            crime={<Todo>A real quote from someone I worked with</Todo>}
          />
        )}

        <VivreCard rotate={1} label="VIVRE CARD · BLANK">
          <p className="font-serif text-[24px] italic leading-[30px] text-[#2b1c0f]">Worked with me? Add your name to the crew.</p>
          <a
            href={`mailto:${EMAIL}?subject=${encodeURIComponent("Add my name to the crew")}`}
            className="relative z-10 w-fit break-all font-mono text-[14px] text-[#1f5575] underline decoration-[#1f5575]/50 underline-offset-4 hover:text-[#17324a] hover:decoration-current"
          >
            {EMAIL}
          </a>
        </VivreCard>
      </div>
    </Chapter>
  );
}
