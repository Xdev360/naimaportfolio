"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { codeScrolls, type CodeScroll } from "@/data/home";
import Chapter from "./Chapter";

const A = "/figma/home";
const FIBRES = [16, 56, 94, 136, 172, 215, 254, 292, 335, 373];

function Rod() {
  return (
    <div aria-hidden className="relative h-[38px] w-[358px]">
      <div className="absolute inset-[-10.53%_0_-52.63%_0]">
        <img src={`${A}/scroll-rod.svg`} alt="" className="block size-full max-w-none" />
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
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const delay = { transitionDelay: `${index * 180}ms` };

  return (
    <article ref={ref} data-open={open} className="home-scroll relative h-[502px] w-[358px] shrink-0" aria-label={s.title}>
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
                <img src={`${A}/stain-${st.n}.svg`} alt="" className="block size-full max-w-none" />
              </div>
            </div>
          ))}

          <div className="relative flex flex-col items-start gap-[14px] px-[34px] pb-[56px] pt-[46px]">
            <p className="font-mono text-[13px] leading-none tracking-[2px] text-[#8a5a1c]">{s.kicker}</p>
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
              Read the log →<span className="sr-only">: {s.title}</span>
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
          <img src={`${A}/seal-crest.svg`} alt="" className="absolute left-[11px] top-[11px] block size-[26px] max-w-none" />
        </div>
      </div>
    </article>
  );
}

/** Chapter 04 · My sailing code (Figma 154:1460, scrolls 154:1469; mobile 341:33340). */
export default function SailingCode() {
  return (
    <Chapter
      id="code"
      label="My sailing code"
      log="LOG 04"
      title="My sailing code"
      subtitle="Three rules I keep on every voyage, and the proof behind each."
    >
      <div className="mx-auto flex max-w-[1160px] flex-wrap justify-center gap-[18px] px-5 md:gap-[23px]">
        {codeScrolls.map((s, i) => (
          <Scroll key={s.kicker} s={s} index={i} />
        ))}
      </div>
    </Chapter>
  );
}
