"use client";
/* eslint-disable @next/next/no-img-element */

import Sym from "@/components/ui/Sym";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import CrewIcon from "@/components/art/CrewIcon";
import { codeScrolls, crewRoles, type CodeScroll } from "@/data/home";
import { playSfx } from "@/lib/sfx";
import Chapter from "./Chapter";

const A = "/figma/home";
const FIBRES = [16, 56, 94, 136, 172, 215, 254, 292, 335, 373];

function Rod() {
  return (
    <div aria-hidden className="relative h-[38px] w-[358px]">
      <div className="absolute inset-[-10.53%_0_-52.63%_0]">
        <img loading="lazy" src={`${A}/scroll-rod.svg`} alt="" className="block size-full max-w-none" />
      </div>
    </div>
  );
}

/** One hanging scroll (Figma "Scroll · 一 · WAY 01", 358 × 502). Unrolls when it scrolls into view. */
function Scroll({ s, index }: { s: CodeScroll; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setOpen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOpen(true);
          io.disconnect();
          window.setTimeout(() => playSfx("unroll", { volume: 0.9 }), index * 180);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [index]);

  const delay = { transitionDelay: `${index * 180}ms` };

  return (
    <article ref={ref} data-open={open} className="home-scroll relative h-[502px] w-[358px] shrink-0" aria-label={s.title}>
      <div
        className="home-scroll-sway absolute inset-0"
        style={{ "--sway": `${4.6 + index * 0.9}s`, animationDelay: `${index * -1.3}s` } as React.CSSProperties}
      >
      {/* Parchment sheet: height animates 0 → 430 */}
      <div
        className="home-scroll-sheet absolute left-[24px] top-[30px] w-[310px] overflow-hidden shadow-[0_14px_24px_#00000059]"
        style={delay}
      >
        <div
          className="relative h-[430px] w-[310px] shadow-[inset_0_0_40px_#5c33128c]"
          style={{
            background:
              "linear-gradient(90deg, rgb(227,203,152) 0%, rgb(244,229,190) 12%, rgb(244,229,190) 88%, rgb(221,195,140) 100%)",
          }}
        >
          {FIBRES.map((y) => (
            <span key={y} aria-hidden className="absolute left-[21px] h-px w-[268px] bg-[#6b44230d]" style={{ top: y }} />
          ))}
          {s.stains.map((st) => (
            <div
              key={st.n}
              aria-hidden
              className="absolute"
              style={{ left: st.left, top: st.top, width: st.w, height: st.h }}
            >
              <div className="absolute" style={{ inset: `-${st.insetV}% -${st.insetH}%` }}>
                <img loading="lazy" src={`${A}/stain-${st.n}.svg`} alt="" className="block size-full max-w-none" />
              </div>
            </div>
          ))}

          <div className="relative flex flex-col items-start gap-[14px] px-[34px] pb-[56px] pt-[46px]">
            <p className="font-mono text-[13px] leading-none tracking-[2px] text-[#8a5a1c]"><Sym>{s.kicker}</Sym></p>
            <h3 className="w-[242px] font-serif text-[34px] italic leading-[38px] text-[#3a2412]">{s.title}</h3>
            <p className="font-serif text-[18px] leading-[26px] text-[#5a3f26]">{s.body}</p>
            <ul className="flex flex-wrap gap-[8px] pt-[4px]" aria-label="Related work">
              {s.chips.map((c) => (
                <li key={c.label}>
                  {c.href ? (
                    <Link
                      href={c.href}
                      className="block rounded-full border border-[#8e2a1bcc] px-[12px] py-[5px] font-mono text-[12px] leading-none text-[#8e2a1b] transition-colors hover:bg-[#8e2a1b14]"
                    >
                      {c.label}
                    </Link>
                  ) : (
                    <span className="block rounded-full border border-[#8e2a1bcc] px-[12px] py-[5px] font-mono text-[12px] leading-none text-[#8e2a1b]">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <Link
              href={s.logHref}
              className="font-mono text-[14px] text-[#3a2412] underline-offset-4 transition-colors hover:text-[#8e2a1b] hover:underline"
            >
              <Sym>Read the log →</Sym>
              <span className="sr-only">: {s.title}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Top rod (fixed) */}
      <div className="absolute left-0 top-0">
        <Rod />
      </div>

      {/* Bottom rod + wax seal travel down as the scroll unrolls */}
      <div className="home-scroll-bottom absolute left-0 top-[464px]" style={delay}>
        <Rod />
        <div
          aria-hidden
          className="absolute left-[155px] top-[-18px] size-[48px] rounded-[24px] [filter:drop-shadow(0_3px_3px_#00000066)]"
          style={{ background: "radial-gradient(circle at 50% 50%, #d4513c 0%, #a93828 55%, #7e1f14 100%)" }}
        >
          <img loading="lazy" src={`${A}/seal-crest.svg`} alt="" className="absolute left-[11px] top-[11px] block size-[26px] max-w-none" />
        </div>
      </div>
      </div>
    </article>
  );
}

const GUSTS = [
  { top: "8%", dur: 7, delay: 0, w: 420 },
  { top: "31%", dur: 9, delay: -3.5, w: 360 },
  { top: "55%", dur: 6.5, delay: -1.8, w: 480 },
  { top: "78%", dur: 8.5, delay: -5.2, w: 340 },
  { top: "92%", dur: 10, delay: -7, w: 400 },
];
const LEAVES = [
  { top: "20%", dur: 12, delay: -2, size: 14, hue: "#b8791a" },
  { top: "62%", dur: 15, delay: -9, size: 11, hue: "#8a5a1c" },
  { top: "40%", dur: 13, delay: -6, size: 9, hue: "#d29a3a" },
];

/** Air moving through the chapter: wind streaks and a few drifting leaves. */
function Wind() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 inset-y-[-40px] overflow-hidden">
      {GUSTS.map((g, i) => (
        <svg
          key={i}
          viewBox="0 0 400 40"
          className="home-wind absolute left-0 h-[40px] text-ink/40"
          style={{ top: g.top, width: g.w, "--dur": `${g.dur}s`, animationDelay: `${g.delay}s`, strokeDasharray: "140 380" } as React.CSSProperties}
          fill="none"
        >
          <path d="M0 22 C60 6 110 36 170 20 S280 4 330 18 S380 30 400 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M40 30 C90 22 140 36 200 28" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
        </svg>
      ))}
      {LEAVES.map((l, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className="home-leaf absolute left-0"
          style={{ top: l.top, width: l.size, height: l.size, "--dur": `${l.dur}s`, animationDelay: `${l.delay}s` } as React.CSSProperties}
        >
          <path d="M2 18 C2 8 8 2 18 2 C18 12 12 18 2 18 Z" fill={l.hue} opacity="0.85" />
          <path d="M3 17 L16 4" stroke="#5a3f26" strokeWidth="1" />
        </svg>
      ))}
    </div>
  );
}

/** Chapter 04 · My sailing code (Figma 154:1460, scrolls 154:1469; mobile 341:33340). */
export default function SailingCode() {
  const windRef = useRef<HTMLDivElement>(null);

  // A soft gust every so often while the scrolls are on screen.
  useEffect(() => {
    const el = windRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const gust = () => {
      playSfx("wind", { volume: 0.22 });
      timer = window.setTimeout(gust, 8000 + Math.random() * 5000);
    };
    const io = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) timer = window.setTimeout(gust, 600);
    }, { threshold: 0.25 });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <Chapter
      id="code"
      label="My sailing code"
      log="LOG 04"
      title="My sailing code"
      subtitle="Three rules I keep on every voyage, and the proof behind each."
    >
      <div ref={windRef} className="relative">
        <Wind />
        <div className="relative mx-auto flex max-w-[1160px] flex-wrap justify-center gap-[18px] px-5 md:gap-[23px]">
          {codeScrolls.map((s, i) => (
            <Scroll key={s.kicker} s={s} index={i} />
          ))}
        </div>
      </div>

      {/* Crew roles */}
      <div className="relative mx-auto mt-[34px] max-w-[1160px] px-5 md:mt-[64px]">
        <h3 className="text-center font-serif text-[28px] italic leading-tight text-ink md:text-[36px]">Every post I hold on the ship</h3>
        <ul className="mt-[18px] grid gap-[14px] sm:grid-cols-2 md:mt-[28px] md:gap-[20px] lg:grid-cols-4">
          {crewRoles.map((r) => (
            <li key={r.role} className="flex flex-col gap-[10px] border-[1.5px] border-ink/25 bg-surface px-[20px] py-[20px]">
              <CrewIcon name={r.icon} className="size-[46px] text-gold" />
              <h4 className="font-serif text-[26px] italic leading-none text-ink">{r.role}</h4>
              <p className="font-serif text-[17px] leading-[1.4] text-muted">{r.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </Chapter>
  );
}
