"use client";

import { useEffect, useRef } from "react";
import { playSfx } from "@/lib/sfx";
import { EMAIL } from "@/lib/site";

export const PONEGLYPH_EVENT = "open-poneglyph";
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

/** Invented glyphs, carved as strokes on a 20 × 20 cell. */
const GLYPHS = ["M3 3 H17 V10 H8 V17", "M10 3 V17 M4 8 H16", "M4 17 V6 L10 3 L16 6 V17 M4 11 H16", "M3 10 H17 M10 3 L4 17 M10 3 L16 17", "M4 4 H16 V16 H4 Z M10 8 V12", "M3 5 L10 12 L17 5 M10 12 V17", "M5 3 V17 H15 M10 3 V12"];

export function StoneCarving({ rows, cols, className = "" }: { rows: number; cols: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${cols * 24} ${rows * 24}`} className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden>
      {Array.from({ length: rows * cols }, (_, i) => (
        <path key={i} d={GLYPHS[(i * 5 + Math.floor(i / cols) * 3) % GLYPHS.length]} transform={`translate(${(i % cols) * 24 + 2} ${Math.floor(i / cols) * 24 + 2})`} />
      ))}
    </svg>
  );
}

/** The hidden stone. Opens with the Konami code, or the small stone in the footer. */
export default function Poneglyph() {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = () => {
      const d = ref.current;
      if (!d || d.open) return;
      playSfx("stone");
      d.showModal();
    };
    let step = 0;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      step = key === KONAMI[step] ? step + 1 : key === KONAMI[0] ? (step === 2 ? 2 : 1) : 0;
      if (step === KONAMI.length) {
        step = 0;
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(PONEGLYPH_EVENT, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(PONEGLYPH_EVENT, open);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="poneglyph-title"
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="w-[min(560px,calc(100vw-32px))] rounded-[6px] border-[3px] border-[#1d2a3d] bg-[#34455f] p-0 text-[#eef3fa] shadow-[inset_0_0_60px_#141d2b,0_24px_60px_rgb(0_0_0/0.5)] backdrop:bg-[#070b14]/75"
    >
      <div className="relative overflow-hidden px-[26px] pb-[28px] pt-[30px] text-center md:px-[44px] md:pb-[40px]">
        <StoneCarving rows={3} cols={16} className="mx-auto w-full text-[#8fa6c8]" />
        <h2 id="poneglyph-title" className="mt-[22px] font-serif text-[34px] italic leading-tight">
          A Poneglyph
        </h2>
        <p className="mt-[12px] font-serif text-[20px] leading-[1.45]">
          You found it. Most people scroll past. That&apos;s the same instinct I look for in users and the same one I design for. Say hi at{" "}
          <a href={`mailto:${EMAIL}?subject=Poneglyph`} className="break-all underline underline-offset-4 hover:text-white">
            {EMAIL}
          </a>{" "}
          and mention the Poneglyph.
        </p>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="mt-[24px] rounded-[2px] border-[1.5px] border-[#eef3fa]/80 px-[24px] py-[12px] font-mono text-[15px] leading-none hover:bg-white/10"
        >
          Leave the stone
        </button>
      </div>
    </dialog>
  );
}
