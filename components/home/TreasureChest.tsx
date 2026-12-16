"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { buttonClass } from "@/components/ui";
import { playSfx } from "@/lib/sfx";
import ChestLid from "./ChestLid";
import { chestLabels, chestLoot, chestMockupBehind, chestMockups, type ChestMockup } from "@/data/home";
import Chapter from "./Chapter";

const A = "/figma/home";
const STAGE_W = 1440;
const STAGE_H = 989;
/** Where the treasure comes out of, in stage pixels. */
const MOUTH_X = 696;
const MOUTH_Y = 440;
const RATTLE_MS = 420;

type ChestState = "closed" | "rattling" | "open";

/** Start offset (from the chest's mouth) + stagger for a piece that pops out. */
function popStyle(left: number, top: number, w: number, h: number, delayMs: number): CSSProperties {
  return {
    left,
    top,
    width: w,
    height: h,
    "--dx": `${MOUTH_X - (left + w / 2)}px`,
    "--dy": `${MOUTH_Y - (top + h / 2)}px`,
    animationDelay: `${delayMs}ms`,
  } as CSSProperties;
}

function Mockup({ m, delay }: { m: ChestMockup; delay: number }) {
  return (
    <div className="chest-pop absolute" style={popStyle(m.left, m.top, m.width, m.height, delay)}>
      <Link
        href={`/treasure/${m.slug}`}
        tabIndex={-1}
        aria-hidden
        className="block size-full transition-transform duration-300 ease-out hover:-translate-y-3"
      >
        <img src={`${A}/mockup-${m.id}.webp`} alt="" className="block size-full max-w-none" draggable={false} />
      </Link>
    </div>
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
  const [state, setState] = useState<ChestState>("closed");
  const openerRef = useRef<HTMLButtonElement>(null);
  const firstLabelRef = useRef<HTMLAnchorElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const openChest = () => {
    if (state !== "closed") return;
    const keyboard = document.activeElement === openerRef.current && openerRef.current?.matches(":focus-visible");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finish = () => {
      setState("open");
      playSfx("chestOpen");
      if (keyboard) window.setTimeout(() => firstLabelRef.current?.focus({ preventScroll: true }), 50);
    };
    if (reduced) return finish();
    setState("rattling");
    playSfx("rattle");
    timer.current = window.setTimeout(finish, RATTLE_MS);
  };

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
          data-state={state}
          className={`chest absolute left-0 top-0 origin-top-left ${scale === null ? "invisible" : ""}`}
          style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale ?? 1})` }}
        >
          {/* Log-pose rings + marker */}
          <div aria-hidden className="pointer-events-none">
            <img src={`${A}/chest-ring-1420.png`} alt="" className="absolute left-[10px] top-[-287px] block size-[1420px] max-w-none" />
            <img src={`${A}/chest-ring-1160.png`} alt="" className="absolute left-[140px] top-[-157px] block size-[1160px] max-w-none" />
            <img src={`${A}/chest-ring-900.png`} alt="" className="absolute left-[270px] top-[-27px] block size-[900px] max-w-none" />
            <img src={`${A}/chest-marker.svg`} alt="" className="absolute left-[715px] top-[-32px] block size-[10px] max-w-none" />
          </div>

          {/* Light burst when the lid flies off */}
          <div
            aria-hidden
            className="chest-burst pointer-events-none absolute size-[1100px] rounded-full"
            style={{ left: MOUTH_X, top: MOUTH_Y }}
          />

          <div className="chest-rig absolute inset-0">
            <Mockup m={chestMockupBehind} delay={420} />

            <div aria-hidden className="chest-glow pointer-events-none absolute left-[221.4px] top-[483.2px] h-[432px] w-[892.8px]">
              <div className="absolute inset-[-23.33%_-11.29%]">
                <img src={`${A}/treasure-glow.svg`} alt="" className="fx-glow block size-full max-w-none" />
              </div>
            </div>

            {/* Chest back (open lid + inside) */}
            <img
              src={`${A}/chest-art.svg`}
              alt=""
              aria-hidden
              className="chest-back pointer-events-none absolute left-[196px] top-[9px] block h-[828px] w-[944.4px] max-w-none"
            />

            {chestMockups.map((m, i) => (
              <Mockup key={m.id} m={m} delay={260 + i * 70} />
            ))}

            {/* Chest front, drawn over the mockups */}
            <div aria-hidden className="pointer-events-none absolute left-[196px] top-[472px] h-[365px] w-[945px] overflow-hidden">
              <div className="absolute inset-[-126.9%_0.06%_0.05%_0]">
                <img src={`${A}/chest-art.svg`} alt="" className="block size-full max-w-none" />
              </div>
            </div>

            {/* Closed lid (flies off when opened) */}
            <ChestLid className="chest-lid pointer-events-none absolute left-[196px] top-[9px] block h-[828px] w-[944.4px] max-w-none" />
          </div>

          {/* Coins, gems, sparks */}
          <div aria-hidden className="pointer-events-none">
            {chestLoot.map((l, i) => (
              <div
                key={i}
                className="chest-fly absolute flex items-center justify-center"
                style={popStyle(l.left, l.top, l.w, l.h, 380 + (i % 9) * 60)}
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
                      className="fx-jiggle block size-full max-w-none"
                      style={{ animationDelay: `${(i % 7) * -0.4}s` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Labels → case studies */}
          <div inert={state !== "open"}>
            {chestLabels.map((l, i) => (
              <div key={l.slug} className="chest-pop absolute" style={popStyle(l.left, l.top, l.width, 51.6, 900 + i * 90)}>
                <Link
                  ref={i === 0 ? firstLabelRef : undefined}
                  href={`/treasure/${l.slug}`}
                  aria-label={`${l.name}, ${l.tag.toLowerCase()} case study`}
                  className="flex h-[51.6px] w-full items-center gap-[12px] rounded-[2.4px] border-[1.2px] border-[#b8791ab3] bg-[#f8fcfef0] px-[16.8px] py-[9.6px] shadow-[0_7.2px_19.2px_#17334a24] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1.5 hover:shadow-[0_14px_26px_#17334a33]"
                >
                  <span className="whitespace-nowrap font-serif text-[22.8px] italic leading-none text-[#17324a]">{l.name}</span>
                  <span className="whitespace-nowrap font-mono text-[12px] leading-none tracking-[0.96px] text-[#b8791a]">{l.tag}</span>
                </Link>
              </div>
            ))}
          </div>

          {/* Tap to open */}
          {state !== "open" && (
            <>
              <button
                ref={openerRef}
                type="button"
                onClick={openChest}
                aria-label="Open the treasure chest"
                className="absolute left-[196px] top-[240px] h-[600px] w-[945px] cursor-pointer rounded-[40px] focus-visible:outline-4 focus-visible:outline-offset-8 focus-visible:outline-gold"
              />
              <p
                aria-hidden
                className="chest-hint pointer-events-none absolute left-[732px] top-[150px] flex items-center gap-[10px] whitespace-nowrap rounded-full border-[1.5px] border-[#b8791a] bg-[#f8fcfef0] px-[28px] py-[14px] font-mono text-[24px] tracking-[2px] text-[#8a5a1c] shadow-[0_8px_20px_#17334a2e]"
              >
                TAP TO OPEN <span className="text-[22px]">↓</span>
              </p>
            </>
          )}

          {/* Caption + CTA (in-stage from md; below the stage on phones) */}
          <div className="absolute left-0 top-[861px] hidden w-full flex-col items-center gap-[21px] md:flex">
            <p className="font-mono text-[13px] leading-none tracking-[3px] text-[#b8791a]">
              {state === "open" ? "SIX PIECES OF TREASURE INSIDE" : "TAP THE CHEST TO OPEN IT"}
            </p>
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
        <p className="font-mono text-[11px] leading-none tracking-[2.5px] text-[#b8791a]">
          {state === "open" ? "SIX PIECES OF TREASURE INSIDE" : "TAP THE CHEST TO OPEN IT"}
        </p>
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
