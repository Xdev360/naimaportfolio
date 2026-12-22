"use client";
/* eslint-disable @next/next/no-img-element */

import Sym from "@/components/ui/Sym";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { buttonClass } from "@/components/ui";
import { playSfx } from "@/lib/sfx";
import ChestLid from "./ChestLid";
import { chestLoot, chestMockupBehind, chestMockups, type ChestMockup } from "@/data/home";
import Chapter from "./Chapter";
import GrandLineMap from "./GrandLineMap";
import ProjectCards from "./ProjectCards";

const A = "/figma/home";
const STAGE_W = 1440;
const STAGE_H = 989;
/**
 * The chest artwork spans x 196 to 1140 in its own coordinates, so its middle is x 668. The rig is shifted
 * by the difference so the chest sits on the stage's centre line, with everything inside it moving along.
 */
const ART_CX = 668;
const RIG_SHIFT = STAGE_W / 2 - ART_CX;
/** Height of the chest's mouth, where the treasure comes out of. */
const MOUTH_Y = 440;
const RATTLE_MS = 420;
const CLOSE_MS = 620;

type ChestState = "closed" | "rattling" | "open" | "closing";

/** Start offset (from the chest's mouth) + stagger for a piece that pops out. `mouthX` depends on the parent. */
function popStyle(mouthX: number, left: number, top: number, w: number, h: number, delayMs: number): CSSProperties {
  return {
    left,
    top,
    width: w,
    height: h,
    "--dx": `${mouthX - (left + w / 2)}px`,
    "--dy": `${MOUTH_Y - (top + h / 2)}px`,
    animationDelay: `${delayMs}ms`,
  } as CSSProperties;
}

function Mockup({ m, delay }: { m: ChestMockup; delay: number }) {
  return (
    <div className="chest-pop absolute" style={popStyle(ART_CX, m.left, m.top, m.width, m.height, delay)}>
      <Link
        href={`/treasure/${m.slug}`}
        tabIndex={-1}
        className="block size-full transition-transform duration-300 ease-out hover:-translate-y-3"
      >
        <img src={`${A}/mockup-${m.id}.webp`} alt={m.alt} loading="lazy" className="block size-full max-w-none" draggable={false} />
      </Link>
    </div>
  );
}

/**
 * Chapter 02 · The treasure chest. The showcase is drawn on a fixed 1440 × 989 stage and scaled to fit the
 * viewport width (on phones it bleeds 21px each side). Tap to open: mockups burst out, and the project
 * cards or the Grand Line map appear below. It closes again too.
 */
export default function TreasureChest() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  const [state, setState] = useState<ChestState>("closed");
  const [view, setView] = useState<"cards" | "map">("cards");
  const openerRef = useRef<HTMLButtonElement>(null);
  const hoardRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const openChest = () => {
    if (state !== "closed") return;
    const keyboard = !!openerRef.current?.matches(":focus-visible");
    const finish = () => {
      setState("open");
      playSfx("chestOpen");
      // The opener is about to go away: keyboard users land on what came out of the chest.
      if (keyboard) window.setTimeout(() => hoardRef.current?.focus(), 50);
    };
    if (reducedMotion()) return finish();
    setState("rattling");
    playSfx("rattle");
    timer.current = window.setTimeout(finish, RATTLE_MS);
  };

  const closeChest = () => {
    if (state !== "open") return;
    const finish = () => {
      setState("closed");
      window.setTimeout(() => openerRef.current?.focus({ preventScroll: true }), 50);
    };
    wrapRef.current?.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" });
    if (reducedMotion()) return finish();
    setState("closing");
    playSfx("rattle", { volume: 0.6 });
    timer.current = window.setTimeout(finish, CLOSE_MS);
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
            <img loading="lazy" src={`${A}/chest-ring-1420.webp`} alt="" className="absolute left-[10px] top-[-287px] block size-[1420px] max-w-none" />
            <img loading="lazy" src={`${A}/chest-ring-1160.webp`} alt="" className="absolute left-[140px] top-[-157px] block size-[1160px] max-w-none" />
            <img loading="lazy" src={`${A}/chest-ring-900.webp`} alt="" className="absolute left-[270px] top-[-27px] block size-[900px] max-w-none" />
            <img loading="lazy" src={`${A}/chest-marker.svg`} alt="" className="absolute left-[715px] top-[-32px] block size-[10px] max-w-none" />
          </div>

          {/* Light burst when the lid flies off */}
          <div
            aria-hidden
            className="chest-burst pointer-events-none absolute size-[1100px] rounded-full"
            style={{ left: STAGE_W / 2, top: MOUTH_Y }}
          />

          <div className="absolute top-0 size-full" style={{ left: RIG_SHIFT }}>
            <div className="chest-rig absolute inset-0">
            <Mockup m={chestMockupBehind} delay={420} />

            <div aria-hidden className="chest-glow pointer-events-none absolute left-[221.4px] top-[483.2px] h-[432px] w-[892.8px]">
              <div className="absolute inset-[-23.33%_-11.29%]">
                <img loading="lazy" src={`${A}/treasure-glow.svg`} alt="" className="fx-glow block size-full max-w-none" />
              </div>
            </div>

            {/* Chest back (open lid + inside) */}
            <img loading="lazy"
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
                <img loading="lazy" src={`${A}/chest-art.svg`} alt="" className="block size-full max-w-none" />
              </div>
            </div>

            {/* Closed lid (flies off when opened) */}
            <ChestLid className="chest-lid pointer-events-none absolute left-[196px] top-[9px] block h-[828px] w-[944.4px] max-w-none" />
            </div>
          </div>

          {/* Coins, gems, sparks */}
          <div aria-hidden className="pointer-events-none">
            {chestLoot.map((l, i) => (
              <div
                key={i}
                className="chest-fly absolute flex items-center justify-center"
                style={popStyle(STAGE_W / 2, l.left, l.top, l.w, l.h, 380 + (i % 9) * 60)}
              >
                {l.kind === "spark" ? (
                  <img loading="lazy"
                    src={l.src}
                    alt=""
                    className="home-twinkle block size-full max-w-none"
                    style={{ animationDelay: `${(i % 5) * -0.55}s` }}
                  />
                ) : (
                  <div style={{ width: l.iw, height: l.ih, transform: `rotate(${l.rotate}deg)` }}>
                    <img loading="lazy"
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

          {/* Tap to open */}
          {(state === "closed" || state === "rattling") && (
            <button
              ref={openerRef}
              type="button"
              onClick={openChest}
              aria-label="Open the treasure chest"
              className="absolute top-[240px] h-[600px] w-[945px] cursor-pointer rounded-[40px] focus-visible:outline focus-visible:outline-[6px] focus-visible:outline-offset-8 focus-visible:outline-gold"
              style={{ left: 196 + RIG_SHIFT }}
            />
          )}
        </div>

        {/* The one "tap" hint. It sits outside the scaled stage so it stays readable on phones. */}
        {(state === "closed" || state === "rattling") && (
          <p
            aria-hidden
            className="chest-hint pointer-events-none absolute left-1/2 top-[11%] whitespace-nowrap rounded-full border-[1.5px] border-[#b8791a] bg-[#f8fcfe] px-[18px] py-[9px] font-mono text-[12px] tracking-[1.5px] text-[#7a4a08] shadow-[0_8px_20px_#17334a2e] md:px-[24px] md:py-[12px] md:text-[15px]"
          >
            <Sym>TAP THE CHEST TO OPEN IT ↓</Sym>
          </p>
        )}
      </div>

      {state === "open" && (
        <div
          ref={hoardRef}
          tabIndex={-1}
          role="region"
          aria-label="What was inside the chest"
          className="relative z-10 mx-auto mt-[14px] w-full max-w-[1200px] px-5 outline-none md:mt-[-24px]"
        >
          <p className="text-center font-mono text-[12px] uppercase leading-[1.5] tracking-[2.5px] text-gold md:text-[13px]">Six pieces of treasure inside</p>
          <div className="mb-[26px] mt-[16px] flex flex-wrap items-center justify-center gap-[10px]">
            <div role="group" aria-label="How to look at the projects" className="flex rounded-[2px] border-[1.5px] border-ink/70">
              {(
                [
                  ["cards", "Treasure"],
                  ["map", "Grand Line map"],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={`px-[16px] py-[11px] font-mono text-[13px] leading-none transition-colors md:px-[20px] md:text-[14px] ${
                    view === v ? "bg-btn-bg text-btn-fg" : "text-ink hover:bg-ink/10"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button type="button" onClick={closeChest} className="px-[12px] py-[11px] font-mono text-[13px] leading-none text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink md:text-[14px]">
              Close the chest
            </button>
          </div>
          {view === "cards" ? <ProjectCards /> : <GrandLineMap />}
        </div>
      )}

      <p className={`relative z-10 text-center ${state === "open" ? "mt-[34px]" : "mt-[10px] md:mt-[-60px]"}`}>
        <Link href="/treasure" className={buttonClass("primary")}>
          <Sym>View all treasure →</Sym>
        </Link>
      </p>
    </Chapter>
  );
}
