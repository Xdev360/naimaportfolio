"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui";
import { chestLabels, chestLoot, chestMockupBehind, chestMockups, type ChestMockup } from "@/data/home";
import Chapter from "./Chapter";

const A = "/figma/home";
const STAGE_W = 1440;
const STAGE_H = 989;

function Mockup({ m }: { m: ChestMockup }) {
  return (
    <Link
      href={`/treasure/${m.slug}`}
      tabIndex={-1}
      aria-hidden
      className="absolute block transition-transform duration-300 ease-out hover:-translate-y-3"
      style={{ left: m.left, top: m.top, width: m.width, height: m.height }}
    >
      <img src={`${A}/mockup-${m.id}.webp`} alt="" className="block size-full max-w-none" draggable={false} />
    </Link>
  );
}

/**
 * Chapter 02 · The treasure chest (Figma 154:1343, showcase 269:14239; mobile 341:29308).
 * The showcase is drawn on a fixed 1440 × 989 stage and scaled to fit the viewport width,
 * exactly as the 390 frame scales it (432px wide, bleeding 21px each side).
 */
export default function TreasureChest() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / STAGE_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <Chapter
      id="treasure"
      label="The treasure chest"
      log="LOG 02"
      title="The treasure chest"
      subtitle="A few pieces from the hoard. Open the chest to see them all."
      className="overflow-x-clip"
    >
      <div
        ref={wrapRef}
        className="relative -ml-[21px] w-[calc(100%+42px)] md:mx-auto md:w-full md:max-w-page"
        style={{ aspectRatio: `${STAGE_W} / ${STAGE_H}` }}
      >
        <div
          className={`absolute left-0 top-0 origin-top-left ${scale === null ? "invisible" : ""}`}
          style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale ?? 1})` }}
        >
          {/* Log-pose rings + marker */}
          <div aria-hidden className="pointer-events-none">
            <img src={`${A}/chest-ring-1420.png`} alt="" className="absolute left-[10px] top-[-287px] block size-[1420px] max-w-none" />
            <img src={`${A}/chest-ring-1160.png`} alt="" className="absolute left-[140px] top-[-157px] block size-[1160px] max-w-none" />
            <img src={`${A}/chest-ring-900.png`} alt="" className="absolute left-[270px] top-[-27px] block size-[900px] max-w-none" />
            <img src={`${A}/chest-marker.svg`} alt="" className="absolute left-[715px] top-[-32px] block size-[10px] max-w-none" />
          </div>

          <Mockup m={chestMockupBehind} />

          <div aria-hidden className="pointer-events-none absolute left-[221.4px] top-[483.2px] h-[432px] w-[892.8px]">
            <div className="absolute inset-[-23.33%_-11.29%]">
              <img src={`${A}/treasure-glow.svg`} alt="" className="block size-full max-w-none" />
            </div>
          </div>

          {/* Chest back (lid + inside) */}
          <img
            src={`${A}/chest-art.svg`}
            alt=""
            aria-hidden
            className="pointer-events-none absolute left-[196px] top-[9px] block h-[828px] w-[944.4px] max-w-none"
          />

          {chestMockups.map((m) => (
            <Mockup key={m.id} m={m} />
          ))}

          {/* Chest front, drawn over the mockups */}
          <div aria-hidden className="pointer-events-none absolute left-[196px] top-[472px] h-[365px] w-[945px] overflow-hidden">
            <div className="absolute inset-[-126.9%_0.06%_0.05%_0]">
              <img src={`${A}/chest-art.svg`} alt="" className="block size-full max-w-none" />
            </div>
          </div>

          {/* Coins, gems, sparks */}
          <div aria-hidden className="pointer-events-none">
            {chestLoot.map((l, i) => (
              <div
                key={i}
                className="absolute flex items-center justify-center"
                style={{ left: l.left, top: l.top, width: l.w, height: l.h }}
              >
                {l.kind === "spark" ? (
                  <img
                    src={l.src}
                    alt=""
                    className="home-twinkle block size-full max-w-none"
                    style={{ animationDelay: `${(i % 5) * -0.55}s` }}
                  />
                ) : (
                  <div style={{ width: l.iw, height: l.ih, transform: `rotate(${l.rotate}deg)` }}>
                    <img
                      src={l.src}
                      alt=""
                      className="home-shine block size-full max-w-none"
                      style={{ animationDelay: `${(i % 7) * -0.65}s` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Labels → case studies */}
          {chestLabels.map((l) => (
            <Link
              key={l.slug}
              href={`/treasure/${l.slug}`}
              aria-label={`${l.name}, ${l.tag.toLowerCase()} case study`}
              className="absolute flex h-[51.6px] items-center gap-[12px] rounded-[2.4px] border-[1.2px] border-[#b8791ab3] bg-[#f8fcfef0] px-[16.8px] py-[9.6px] shadow-[0_7.2px_19.2px_#17334a24] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1.5 hover:shadow-[0_14px_26px_#17334a33]"
              style={{ left: l.left, top: l.top, width: l.width }}
            >
              <span className="whitespace-nowrap font-serif text-[22.8px] italic leading-none text-[#17324a]">{l.name}</span>
              <span className="whitespace-nowrap font-mono text-[12px] leading-none tracking-[0.96px] text-[#b8791a]">{l.tag}</span>
            </Link>
          ))}

          {/* Caption + CTA (in-stage from md; below the stage on phones) */}
          <div className="absolute left-0 top-[861px] hidden w-full flex-col items-center gap-[21px] md:flex">
            <p className="font-mono text-[13px] leading-none tracking-[3px] text-[#b8791a]">SIX PIECES OF TREASURE INSIDE</p>
            <Link
              href="/treasure"
              className={buttonClass(
                "primary",
                "!bg-[#17324a] !py-[13px] !text-[#f8fcfe] dark:!bg-[#f8fcfe] dark:!text-[#17324a]",
              )}
            >
              View all treasure →
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-4 px-5 md:hidden">
        <p className="font-mono text-[11px] leading-none tracking-[2.5px] text-[#b8791a]">SIX PIECES OF TREASURE INSIDE</p>
        <Link
          href="/treasure"
          className={buttonClass("primary", "!bg-[#17324a] !text-[#f8fcfe] dark:!bg-[#f8fcfe] dark:!text-[#17324a]")}
        >
          View all treasure →
        </Link>
      </div>
    </Chapter>
  );
}
