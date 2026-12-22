"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import { ChapterHeader, VoyageRoute } from "@/components/ui";
import { aboutParagraphs, polaroids, type Polaroid } from "@/data/home";

type Offset = { x: number; y: number };

const DESK_QUERY = "(min-width: 1280px) and (hover: hover) and (pointer: fine)";

/**
 * Chapter 01 · About (Figma 154:1313 / 154:1748, mobile 341:29272).
 * From 1280px the polaroids are scattered round the copy like the 1440 frame and can be
 * dragged with a mouse or pen (kept inside the section). Below that they sit in a grid.
 * Clicking / tapping one (without dragging) lifts it up for a closer look.
 */
export default function About() {
  const layerRef = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<Record<string, Offset>>({});
  const [order, setOrder] = useState<string[]>(polaroids.map((p) => p.id));
  const [lifted, setLifted] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const drag = useRef<{
    id: string;
    pointerId: number;
    startX: number;
    startY: number;
    base: Offset;
    min: Offset;
    max: Offset;
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  const bringToFront = useCallback((id: string) => {
    setOrder((o) => [...o.filter((x) => x !== id), id]);
  }, []);

  // Esc or a click elsewhere puts a lifted polaroid back down.
  useEffect(() => {
    if (!lifted) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLifted(null);
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest?.(`[data-pol="${lifted}"]`)) setLifted(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [lifted]);

  // Reset drags when leaving the desk layout (e.g. resizing below 1280px).
  useEffect(() => {
    const mq = window.matchMedia(DESK_QUERY);
    const onChange = () => !mq.matches && setOffsets({});
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /** Movement limits so the polaroid's bounding box stays inside the section. */
  const limits = (el: HTMLElement, id: string) => {
    const layer = layerRef.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const cur = offsets[id] ?? { x: 0, y: 0 };
    return {
      min: { x: cur.x + (layer.left - r.left), y: cur.y + (layer.top - r.top) },
      max: { x: cur.x + (layer.right - r.right), y: cur.y + (layer.bottom - r.bottom) },
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0 || e.pointerType === "touch" || !window.matchMedia(DESK_QUERY).matches) return;
    const el = e.currentTarget.closest<HTMLElement>("[data-pol]");
    if (!el || !layerRef.current) return;
    const { min, max } = limits(el, id);
    drag.current = {
      id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      base: offsets[id] ?? { x: 0, y: 0 },
      min,
      max,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    bringToFront(id);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(d.id);
      setLifted(null);
    }
    const x = Math.min(d.max.x, Math.max(d.min.x, d.base.x + dx));
    const y = Math.min(d.max.y, Math.max(d.min.y, d.base.y + dy));
    setOffsets((o) => ({ ...o, [d.id]: { x, y } }));
  };

  const endDrag = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    suppressClick.current = d.moved;
    drag.current = null;
    setDragging(null);
  };

  const onClick = (id: string) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    bringToFront(id);
    setLifted((cur) => (cur === id ? null : id));
  };

  /** Arrow keys nudge a focused polaroid on the desk layout (keyboard alternative to dragging). */
  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>, id: string) => {
    const step = e.shiftKey ? 40 : 12;
    const delta: Record<string, Offset> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    };
    const dlt = delta[e.key];
    if (!dlt || !window.matchMedia("(min-width: 1280px)").matches) return;
    e.preventDefault();
    const el = e.currentTarget.closest<HTMLElement>("[data-pol]");
    if (!el || !layerRef.current) return;
    const { min, max } = limits(el, id);
    const cur = offsets[id] ?? { x: 0, y: 0 };
    setOffsets((o) => ({
      ...o,
      [id]: {
        x: Math.min(max.x, Math.max(min.x, cur.x + dlt.x)),
        y: Math.min(max.y, Math.max(min.y, cur.y + dlt.y)),
      },
    }));
    bringToFront(id);
  };

  return (
    <section
      id="about"
      aria-label="About me"
      className="relative scroll-mt-[60px] px-5 py-9 md:scroll-mt-[72px] md:pb-[100px] md:pt-[167.5px] xl:min-h-[980px]"
    >
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[13px] z-10 hidden -translate-x-1/2 md:block">
        <VoyageRoute height={140} />
      </div>

      <div className="relative z-[1] mx-auto flex max-w-[560px] flex-col items-center gap-[18px] text-center md:gap-[56px]">
        <ChapterHeader log="LOG 01" title="Hi, I'm Naimat." subtitle="Product designer in Abuja. Blunt, curious, a little goofy." />
        <div className="flex flex-col gap-[18px] font-serif text-[17px] leading-[1.45] text-muted md:text-[20px] md:leading-[29px]">
          {aboutParagraphs.map((p) => (
            <p key={p.slice(0, 16)}>{p}</p>
          ))}
        </div>
      </div>

      {/* Polaroids: grid below 1280px, scattered desk above (positions in home.css) */}
      <div
        ref={layerRef}
        className="relative mx-auto mt-[18px] grid max-w-[350px] grid-cols-2 justify-items-center gap-y-[6px] md:mt-[56px] md:max-w-[680px] md:grid-cols-3 md:gap-y-[28px] xl:absolute xl:inset-y-0 xl:left-1/2 xl:mt-0 xl:block xl:w-full xl:max-w-page xl:-translate-x-1/2"
      >
        {polaroids.map((p) => (
          <PolaroidCard
            key={p.id}
            p={p}
            offset={offsets[p.id]}
            z={order.indexOf(p.id) + 2}
            lifted={lifted === p.id}
            dragging={dragging === p.id}
            onPointerDown={(e) => onPointerDown(e, p.id)}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClick={() => onClick(p.id)}
            onKeyDown={(e) => onKeyDown(e, p.id)}
          />
        ))}
      </div>

      {/* Desk caption (Figma 189:2882) */}
      <div className="relative z-[1] mx-auto mt-[18px] flex w-fit flex-col items-center gap-[7px] bg-white px-[18.5px] text-center dark:bg-transparent md:mt-[56px]">
        <p className="font-serif text-[26px] italic leading-[35px] text-ink md:text-[30px]">Always on my desk</p>
        {/* Only where the polaroids can be dragged (desktop with a mouse) */}
        <p className="home-drag-hint text-center font-mono text-[10px] leading-none text-link md:text-[12px]">Drag things around.</p>
      </div>
    </section>
  );
}

function PolaroidCard({
  p,
  offset,
  z,
  lifted,
  dragging,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClick,
  onKeyDown,
}: {
  p: Polaroid;
  offset?: Offset;
  z: number;
  lifted: boolean;
  dragging: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerCancel: (e: React.PointerEvent<HTMLElement>) => void;
  onClick: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void;
}) {
  const style = {
    "--r": lifted ? "0deg" : `${p.rotate}deg`,
    "--cy": p.cy,
    "--x": p.fromRight ? "auto" : `${(p.cx / 1440) * 100}%`,
    "--xr": p.fromRight ? `${(p.cx / 1440) * 100}%` : "auto",
    "--tx": p.fromRight ? "50%" : "-50%",
    "--dx": `${offset?.x ?? 0}px`,
    "--dy": `${offset?.y ?? 0}px`,
    "--pz-desk": p.large ? 1.1416 : 1,
    zIndex: lifted ? 40 : z,
  } as React.CSSProperties;

  return (
    <div data-pol={p.id} data-dragging={dragging} className="home-pol" style={style}>
      <button
        type="button"
        aria-pressed={lifted}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClick={onClick}
        onKeyDown={onKeyDown}
        className={`home-pol-face group relative flex touch-manipulation select-none flex-col items-center rounded-[1.84px] border-[0.92px] border-[#d9ccb2cc] bg-[#fbf7ef] transition-[transform,filter] duration-300 ease-out [filter:drop-shadow(0_7.36px_8.28px_#17264047)] ${
          lifted
            ? "scale-[1.22] [filter:drop-shadow(0_18px_22px_#17264066)]"
            : dragging
              ? "scale-[1.04] [filter:drop-shadow(0_16px_18px_#17264059)]"
              : "hover:-translate-y-1.5 hover:rotate-[2deg] hover:scale-[1.03] hover:[filter:drop-shadow(0_14px_16px_#17264052)]"
        }`}
        style={{
          gap: "calc(11.04px * var(--pz))",
          padding: "calc(11.04px * var(--pz)) calc(11.04px * var(--pz)) calc(12.88px * var(--pz))",
        }}
      >
        <span
          aria-hidden
          className="absolute left-1/2 bg-[#edcc8099]"
          style={{
            top: "calc(-10.12px * var(--pz))",
            width: "calc(58.88px * var(--pz))",
            height: "calc(18.4px * var(--pz))",
            transform: "translateX(-50%) rotate(3deg)",
          }}
        />
        <img
          src={p.src}
          alt={p.alt}
          loading="lazy"
          draggable={false}
          className="pointer-events-none block max-w-none object-cover"
          style={{ width: "calc(180.32px * var(--pz))", height: "calc(231.84px * var(--pz))" }}
        />
        <span
          className="block font-mono leading-none text-[#17324a]"
          style={{ fontSize: "calc(11.96px * var(--pz))", letterSpacing: "calc(0.92px * var(--pz))" }}
        >
          {p.caption}
        </span>
        <span className="sr-only">{lifted ? "Put it back down" : "Pick it up"}</span>
      </button>
    </div>
  );
}
