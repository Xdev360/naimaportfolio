"use client";

import Sym from "@/components/ui/Sym";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import IslandArt from "@/components/art/IslandArt";
import { islands, type Island } from "@/data/home";
import { visitedIslands } from "@/lib/visited";

const SEA_W = 1700;
const SEA_H = 700;
/** The dashed sailing route through every island, in order. */
const ROUTE = islands
  .map((p, i) => {
    if (!i) return `M ${p.x} ${p.y}`;
    const q = islands[i - 1];
    const mx = (p.x + q.x) / 2;
    return `C ${mx} ${q.y} ${mx} ${p.y} ${p.x} ${p.y}`;
  })
  .join(" ");

/**
 * The Grand Line: a sea chart you drag around (mouse, touch or arrow keys). Each case study is an island;
 * the Log Pose needle always points from the middle of the view to the next one you haven't opened.
 */
export default function GrandLineMap() {
  const viewRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 0, h: 0 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [glide, setGlide] = useState(false);
  const [visited, setVisited] = useState<string[]>([]);
  const drag = useRef<{ id: number; sx: number; sy: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  // On short or narrow screens the whole chart shrinks so its height fits; you then drag it sideways.
  const scale = view.h ? Math.max(Math.min(1, view.h / SEA_H + (view.w >= 900 ? 0.12 : 0)), view.w / SEA_W) : 1;

  const clamp = useCallback(
    (x: number, y: number) => ({
      x: Math.min(0, Math.max(view.w - SEA_W * scale, x)),
      y: Math.min(0, Math.max(view.h - SEA_H * scale, y)),
    }),
    [view.w, view.h, scale],
  );

  const next = islands.find((i) => !visited.includes(i.slug)) ?? null;

  const centreOn = useCallback(
    (i: Island) => {
      setGlide(true);
      setPan(clamp(view.w / 2 - i.x * scale, view.h / 2 - i.y * scale));
    },
    [clamp, view.w, view.h, scale],
  );

  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const measure = () => setView({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const refresh = () => setVisited(visitedIslands());
    refresh();
    window.addEventListener("pageshow", refresh);
    return () => {
      ro.disconnect();
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  useEffect(() => setPan((p) => clamp(p.x, p.y)), [clamp]);

  // Needle: from the centre of the view to the next island, in screen space.
  let angle = 0;
  if (next) {
    const dx = pan.x + next.x * scale - view.w / 2;
    const dy = pan.y + next.y * scale - view.h / 2;
    angle = Math.hypot(dx, dy) < 6 ? 0 : (Math.atan2(dx, -dy) * 180) / Math.PI;
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    suppressClick.current = false;
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: pan.x, y: pan.y, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      d.moved = true;
      suppressClick.current = true;
      setGlide(false);
      viewRef.current?.setPointerCapture(e.pointerId);
    }
    setPan(clamp(d.x + dx, d.y + dy));
  };
  const endDrag = () => {
    drag.current = null;
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const step = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key];
    if (!step) return;
    e.preventDefault();
    setGlide(true);
    setPan((p) => clamp(p.x + step[0], p.y + step[1]));
  };

  return (
    <div className="relative">
      <div
        ref={viewRef}
        role="group"
        tabIndex={0}
        aria-label="Grand Line map. Drag, or use the arrow keys, to sail around. Tab moves from island to island."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        onClickCapture={(e) => {
          if (!suppressClick.current) return;
          e.preventDefault();
          e.stopPropagation();
          suppressClick.current = false;
        }}
        className="gl-sea relative h-[430px] w-full cursor-grab touch-pan-y select-none overflow-hidden border-[3px] border-double border-gold/80 active:cursor-grabbing md:h-[540px]"
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{
            width: SEA_W,
            height: SEA_H,
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
            transition: glide ? "transform 0.5s cubic-bezier(0.3, 0.8, 0.3, 1)" : "none",
            visibility: view.w ? "visible" : "hidden",
          }}
        >
          <svg viewBox={`0 0 ${SEA_W} ${SEA_H}`} className="absolute inset-0 size-full text-ink dark:text-white" aria-hidden>
            <defs>
              <pattern id="gl-waves" width="140" height="84" patternUnits="userSpaceOnUse">
                <path d="M12 30 q10 -10 20 0 q10 10 20 0 M82 68 q10 -10 20 0 q10 10 20 0" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.16" strokeLinecap="round" />
              </pattern>
            </defs>
            <rect width={SEA_W} height={SEA_H} fill="url(#gl-waves)" />
            {/* Chart lines and the calm belts */}
            <g stroke="currentColor" fill="none" opacity="0.18">
              <path d={`M0 70 H${SEA_W} M0 ${SEA_H - 60} H${SEA_W}`} strokeDasharray="2 10" strokeWidth="3" strokeLinecap="round" />
              <circle cx="1590" cy="560" r="62" strokeWidth="2" />
              <path d="M1590 484 L1602 560 L1590 636 L1578 560 Z M1514 560 L1590 548 L1666 560 L1590 572 Z" strokeWidth="2" />
            </g>
            <path d={ROUTE} fill="none" stroke="#8e2a1b" strokeWidth="4" strokeDasharray="12 12" strokeLinecap="round" className="dark:stroke-[#f2b84b]" />
          </svg>

          {islands.map((i) => {
            const seen = visited.includes(i.slug);
            const w = i.big ? 240 : 172;
            return (
              <Link
                key={i.slug}
                href={`/treasure/${i.slug}`}
                draggable={false}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && centreOn(i)}
                className="gl-island absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-[12px]"
                style={{ left: i.x, top: i.y, width: w }}
              >
                <IslandArt art={i.art} className="gl-island-art block w-full" />
                <span
                  className="-mt-[6px] whitespace-nowrap rounded-[2px] border border-[#3a2412]/50 bg-[#f6ebcd] px-[0.6em] py-[0.25em] font-serif italic leading-tight text-[#3a2412]"
                  style={{ fontSize: Math.round((i.big ? 21 : 18) / Math.max(scale, 0.6)) }}
                >
                  {i.name}
                  {seen && (
                    <>
                      <Sym> ✓</Sym>
                      <span className="sr-only"> (visited)</span>
                    </>
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* The Log Pose */}
      <div className="pointer-events-none absolute left-[14px] top-[14px] flex items-center gap-[12px]">
        <svg viewBox="0 0 100 100" className="size-[76px] shrink-0 drop-shadow-[0_6px_10px_rgb(0_0_0/0.3)] md:size-[92px]" aria-hidden>
          <circle cx="50" cy="50" r="46" fill="#8a5a2c" stroke="#3a2412" strokeWidth="3" />
          <circle cx="50" cy="50" r="37" fill="#dff1f8" stroke="#3a2412" strokeWidth="2.5" />
          <g className={next ? "gl-needle" : "gl-needle gl-needle-free"} style={next ? { transform: `rotate(${angle}deg)` } : undefined}>
            <path d="M50 20 L57 50 H43 Z" fill="#c4452f" stroke="#3a2412" strokeWidth="2" strokeLinejoin="round" />
            <path d="M50 80 L57 50 H43 Z" fill="#fbf3dc" stroke="#3a2412" strokeWidth="2" strokeLinejoin="round" />
          </g>
          <circle cx="50" cy="50" r="4.5" fill="#f2b84b" stroke="#3a2412" strokeWidth="2" />
          <path d="M26 38 A28 28 0 0 1 44 23" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        </svg>
        {next ? (
          <button
            type="button"
            onClick={() => centreOn(next)}
            className="pointer-events-auto rounded-[2px] border border-[#3a2412]/50 bg-[#f6ebcd] px-[12px] py-[8px] text-left font-mono text-[12px] leading-[1.35] text-[#3a2412] hover:bg-white md:text-[13px]"
          >
            Next island:
            <br />
            <Sym>{`${next.name} ▸`}</Sym>
          </button>
        ) : (
          <p role="status" className="rounded-[2px] border border-[#3a2412]/50 bg-[#f6ebcd] px-[12px] py-[8px] font-mono text-[12px] leading-[1.35] text-[#3a2412] md:text-[13px]">
            Every island visited.
            <br />
            You found it all.
          </p>
        )}
      </div>
    </div>
  );
}
