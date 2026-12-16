"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, type KeyboardEvent } from "react";
import { ButtonLink, buttonClass } from "@/components/ui";
import { pieceSrc } from "./Board";
import { TEAM, eternalMatchCopy as copy } from "./content";
import type { Side } from "./engine/game";

const SIDES: Side[] = ["w", "b"];

/** 10.1 "Choose a side" · Figma 310:27208 / 310:27403 (start card, 720 wide). */
export default function ChooseSide({
  side,
  onSide,
  onStart,
}: {
  side: Side;
  onSide: (side: Side) => void;
  onStart: () => void;
}) {
  const refs = useRef<Record<Side, HTMLButtonElement | null>>({ w: null, b: null });

  // Radio-group keyboard pattern: arrows move and select.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const next: Side = side === "w" ? "b" : "w";
    onSide(next);
    refs.current[next]?.focus();
  };

  return (
    <section
      aria-labelledby="em-choose-title"
      className="em-card-in flex w-full max-w-[720px] flex-col items-center gap-[14px] border-2 border-ink/80 bg-surface/[0.94] px-5 py-9 text-center md:gap-[18px] md:px-[56px] md:py-[52px]"
    >
      <p className="font-mono text-[11px] tracking-[2px] text-gold md:text-[12px]">{copy.choose.eyebrow}</p>
      <h1
        id="em-choose-title"
        className="font-serif text-[48px] italic leading-[1.05] tracking-[-1px] text-ink sm:text-[60px] md:text-[80px] md:tracking-[-2px]"
      >
        {copy.title}
      </h1>
      <p className="max-w-[600px] font-serif text-[18px] leading-[1.4] text-muted md:text-[22px] md:leading-[31px]">
        {copy.choose.intro}
      </p>

      <div
        role="radiogroup"
        aria-label={copy.choose.sidesLabel}
        onKeyDown={onKeyDown}
        className="grid w-full grid-cols-2 gap-[10px] pt-[6px] md:w-auto md:grid-cols-[277px_277px] md:gap-[14px]"
      >
        {SIDES.map((s) => {
          const checked = side === s;
          return (
            <button
              key={s}
              ref={(el) => {
                refs.current[s] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => onSide(s)}
              onDoubleClick={onStart}
              className={`relative flex flex-col items-center gap-[6px] border bg-deep px-2 py-[14px] md:px-4 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 ${
                checked ? "border-gold shadow-[inset_0_0_0_1px_rgb(var(--gold))]" : "border-ink/25 hover:border-ink/50"
              }`}
            >
              <img src={pieceSrc(s, "k")} alt="" className="size-[56px] md:size-[76px]" />
              <span className="font-serif text-[20px] italic leading-tight text-gold sm:text-[24px] md:text-[28px]">{TEAM[s].name}</span>
              <span className="font-mono text-[11px] text-muted md:text-[12px]">{TEAM[s].tagline}</span>
              {checked && (
                <span
                  aria-hidden
                  className="absolute right-2 top-2 flex size-[22px] items-center justify-center rounded-full bg-gold"
                >
                  <img src="/figma/eternal-match/check-light.svg" alt="" className="h-[8px] w-[10px] dark:hidden" />
                  <img src="/figma/eternal-match/check-dark.svg" alt="" className="hidden h-[8px] w-[10px] dark:block" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-[14px] pt-[10px]">
        <button type="button" onClick={onStart} className={buttonClass("primary", "!px-[30px]")}>
          {copy.choose.start}
        </button>
        <ButtonLink href="/playdeck" variant="ghost" className="!px-[30px]">
          {copy.playdeck}
        </ButtonLink>
      </div>
      <p className="font-mono text-[12px] text-[#7c98ab] dark:text-[#8c87b3]">{copy.choose.footnote}</p>
    </section>
  );
}
