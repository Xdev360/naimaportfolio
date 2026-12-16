/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import { testimonials, type Testimonial } from "@/data/home";
import CardFire from "./CardFire";
import Chapter from "./Chapter";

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
        <img src="/figma/home/vivre-paper.svg" alt="" className="block size-full max-w-none" />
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

/**
 * Chapter 03 · Word from the crew (Figma 154:1428 / 154:1872, mobile 341:32650).
 * Quote cards render only for real entries in data/home.ts → testimonials.
 * The invite card is always last; with no quotes it sits alone in the middle.
 */
export default function Crew() {
  return (
    <Chapter id="crew" label="Word from the crew" log="LOG 03" title="Word from the crew" subtitle="What the crews I've sailed with say.">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-center gap-x-[36px] gap-y-[18px] px-5 md:gap-y-[40px]">
        {testimonials.map((t, i) => (
          <VivreCard key={t.name + i} rotate={ROTATIONS[i % 3]} label="VIVRE CARD">
            <figure className="flex flex-col gap-[8px]">
              <blockquote className="font-serif text-[19px] italic leading-[26px] text-[#2b1c0f]">
                <p>{t.quote}</p>
              </blockquote>
              <figcaption className="flex items-center gap-[10px] pt-[4px]">
                <span
                  aria-hidden
                  className="flex size-[34px] shrink-0 items-center justify-center rounded-[17px] border-[1.5px] border-[#2b1c0f] bg-[#e3c794] font-mono text-[12px] text-[#2b1c0f]"
                >
                  {initialsOf(t)}
                </span>
                <span className="flex flex-col">
                  <span className="font-serif text-[17px] leading-tight text-[#2b1c0f]">{t.name}</span>
                  <span className="font-mono text-[11px] text-[#735433]">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          </VivreCard>
        ))}

        <VivreCard rotate={testimonials.length ? ROTATIONS[testimonials.length % 3] : 1} label="VIVRE CARD · BLANK">
          <p className="font-serif text-[22px] italic leading-[28px] text-[#2b1c0f]">
            This scroll is still blank. If we work together, it could be yours.
          </p>
          <a
            href="#contact"
            className="w-fit font-mono text-[15px] text-[#296b8f] underline-offset-4 transition-colors hover:text-[#17324a] hover:underline"
          >
            Email me ▸
          </a>
        </VivreCard>
      </div>
    </Chapter>
  );
}
