"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect } from "react";
import { ARRIVE_MS, LEAVE_MS, useTheme } from "./ThemeProvider";
import {
  flightStreaks,
  sunriseStreaks,
  transitionCopy,
  transitionImages,
  type Streak,
} from "./transition/transitionData";
import "./transition/transition.css";

/**
 * Theme-switch cinematics, driven by useTheme().transition.
 *   To dark  (octopus balloon): 08.1 lifts off 162:2932 → 08.2 mid-flight 162:3470 → 08.3 arrival 162:4363
 *   To light (Brook):           09.1 rises from the fog 162:5246 → 09.2 dark swept away 162:5621 → 09.3 Skypiea 162:6010
 * "leaving" plays beats 1–2 over the old world; the theme class flips; "arriving" plays beat 3 and fades out.
 * The overlay sits above everything and swallows clicks while it plays. Reduced motion skips it (ThemeProvider).
 */
export default function ThemeTransition() {
  const { transition } = useTheme();

  // Warm the cache once the page is idle so the first switch doesn't flash.
  useEffect(() => {
    let cancelled = false;
    let idleId: number | undefined;
    const warm = () => {
      if (cancelled) return;
      for (const src of transitionImages) {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
        img.decode?.().catch(() => {});
      }
    };
    const schedule = () => {
      const w = window as Window;
      if (typeof w.requestIdleCallback === "function") idleId = w.requestIdleCallback(warm, { timeout: 4000 });
      else idleId = w.setTimeout(warm, 1500);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
      if (idleId !== undefined) {
        const w = window as Window;
        if (typeof w.cancelIdleCallback === "function") w.cancelIdleCallback(idleId);
        else w.clearTimeout(idleId);
      }
    };
  }, []);

  const status = transition ? (transition.to === "dark" ? transitionCopy.toDark.status : transitionCopy.toLight.status) : "";

  return (
    <>
      <p role="status" className="sr-only">
        {status}
      </p>
      {transition && (
        <div
          aria-hidden
          data-phase={transition.phase}
          className="tt-root fixed inset-0 z-[100] cursor-wait select-none overflow-hidden"
          style={{ "--tt-leave": `${LEAVE_MS}ms`, "--tt-arrive": `${ARRIVE_MS}ms` } as React.CSSProperties}
        >
          {transition.to === "dark" ? <OctopusScene /> : <BrookScene />}
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */

function SkyBackground() {
  return (
    <div className="absolute inset-0">
      <img src="/figma/menu/bg-light.jpg" alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-white/[0.12]" />
    </div>
  );
}

function ForestBackground({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <img src="/figma/menu/bg-dark.jpg" alt="" className="absolute inset-0 size-full object-cover" />
    </div>
  );
}

function Streaks({ items, variant, className }: { items: Streak[]; variant: "white" | "warm"; className: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {items.map((s, i) => (
        <div
          key={i}
          className={`tt-streak tt-streak-${variant}`}
          style={{
            left: s.left,
            top: s.top,
            width: s.width,
            height: s.height,
            animationDelay: `${-((i * 97) % 560)}ms`,
          }}
        />
      ))}
    </div>
  );
}

/** Figma "Theme switch" pill (top-right of every 08/09 frame). */
function Pill({ look, active, className }: { look: "light" | "dark"; active: "light" | "dark"; className: string }) {
  const seg = "rounded-[99px] px-[16px] py-[9px]";
  const on = look === "light" ? "bg-[#17324a] text-white" : "bg-[#f2b84b] text-[#1a1530]";
  const off = look === "light" ? "text-[#17324a]" : "text-[#b6b1d4]";
  return (
    <div
      className={`absolute right-[12px] top-[12px] flex origin-top-right scale-[0.85] overflow-clip rounded-[99px] border-[1.5px] font-mono text-[13px] leading-[normal] md:right-[36px] md:top-[32px] md:scale-100 ${
        look === "light" ? "border-[#17324a66] bg-[#ffffffe6]" : "border-[#ffffff66] bg-[#17162fe6]"
      } ${className}`}
    >
      <span className={`${seg} ${active === "light" ? on : off}`}>{transitionCopy.pill.light}</span>
      <span className={`${seg} ${active === "dark" ? on : off}`}>{transitionCopy.pill.dark}</span>
    </div>
  );
}

function Fogs({ className }: { className: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`}>
      <div className="tt-fog-drift absolute left-[-15vw] top-[68.33vh] h-[20vh] w-[130vw]">
        <div className="absolute inset-[-27.78%_-2.67%]">
          <img src="/figma/transition/fog-front.svg" alt="" className="block size-full max-w-none" />
        </div>
      </div>
      <div className="tt-fog-drift absolute left-[-10vw] top-[86.33vh] h-[16vh] w-[120vw] [animation-direction:alternate-reverse]">
        <div className="absolute inset-[-34.72%_-2.89%]">
          <img src="/figma/transition/fog-front-2.svg" alt="" className="block size-full max-w-none" />
        </div>
      </div>
    </div>
  );
}

function Bubble({
  src,
  width,
  text,
  left,
  top,
  className,
}: {
  src: string;
  width: number;
  text: string;
  left: string;
  top: string;
  className: string;
}) {
  return (
    <div
      className={`tt-beat tt-bubble absolute ${className}`}
      style={{ left: `min(${left}, calc(100vw - ${width}px * var(--bs) - 8px))`, top }}
    >
      <div className="tt-bubble-inner relative h-[140px]" style={{ width }}>
        <img src={src} alt="" className="absolute inset-0 block size-full" />
        <p className="absolute left-[15px] right-[15px] top-[25px] text-center font-serif text-[46px] italic leading-[normal] text-[#241e2c]">
          {text}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* To dark · the octopus balloon carries you to Thriller Bark          */
/* ------------------------------------------------------------------ */
function OctopusScene() {
  const copy = transitionCopy.toDark;
  return (
    <>
      <SkyBackground />
      <ForestBackground className="tt-d-forest opacity-0" />
      <div className="tt-d-wash absolute inset-0 bg-gradient-to-r from-[#2a1b5200] to-[#2a1b528c] opacity-0" />
      <Streaks items={flightStreaks} variant="white" className="tt-d-streaks opacity-0" />

      {/* 08.3 ghost in the trees */}
      <div className="tt-beat tt-d-ghost absolute left-[19.44vw] top-[33.33vh] h-[91px] w-[70px]">
        <img src="/figma/transition/ghost.svg" alt="" className="tt-bob absolute inset-0 block size-full" />
      </div>

      <div className="tt-octopus absolute">
        <img src="/figma/transition/octopus.svg" alt="" className="tt-bob block size-full" />
      </div>

      {/* 08.1 */}
      <p className="tt-beat tt-d-liftoff absolute left-[6vw] right-[6vw] top-[12vh] font-serif text-[24px] italic leading-[normal] text-white [text-shadow:0px_2px_8px_#001a3380] md:left-[43vw] md:right-auto md:top-[42.22vh] md:w-[min(560px,50vw)] md:text-[clamp(24px,2.36vw,34px)]">
        {copy.liftOff}
      </p>
      {/* 08.2 */}
      <p className="tt-beat tt-d-whoosh absolute left-[6.25vw] top-[77.78vh] font-serif text-[44px] italic leading-[normal] tracking-[-1px] text-white md:text-[64px]">
        {copy.flight}
      </p>
      {/* 08.3 */}
      <div className="tt-beat tt-d-welcome absolute left-[6.25vw] right-[6vw] top-[66vh] md:top-[68.89vh]">
        <p className="font-mono text-[12px] tracking-[3px] text-[#f2b84b] md:text-[14px]">{copy.eyebrow}</p>
        <p className="mt-[8px] max-w-[760px] font-serif text-[36px] italic leading-[normal] tracking-[-1px] text-[#f4efde] md:text-[60px]">
          {copy.welcome}
        </p>
      </div>

      <Fogs className="tt-beat tt-d-fog" />

      <Pill look="light" active="light" className="tt-pill-a" />
      <Pill look="dark" active="light" className="tt-beat tt-pill-b" />
      <Pill look="dark" active="dark" className="tt-beat tt-pill-c" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* To light · Brook rises from the fog and sweeps the dark away        */
/* ------------------------------------------------------------------ */
function BrookScene() {
  const copy = transitionCopy.toLight;
  return (
    <>
      <SkyBackground />
      <ForestBackground className="tt-l-forest" />

      {/* 09.1 fog Brook rises through */}
      <div className="tt-l-fog pointer-events-none absolute inset-0 opacity-0">
        <div className="tt-fog-drift absolute left-[-5.56vw] top-[84.44vh] h-[22.22vh] w-[111.11vw]">
          <div className="absolute inset-[-25%_-3.13%]">
            <img src="/figma/transition/fog-rise.svg" alt="" className="block size-full max-w-none" />
          </div>
        </div>
      </div>

      {/* 09.2 golden burst + warm streaks */}
      <div className="tt-l-burst absolute left-[calc(50vw-50vh)] top-[-2.22vh] size-[100vh] opacity-0">
        <img src="/figma/transition/golden-burst.svg" alt="" className="absolute inset-0 block size-full" />
      </div>
      <Streaks items={sunriseStreaks} variant="warm" className="tt-l-streaks opacity-0" />

      <div className="tt-brook absolute">
        <img src="/figma/transition/brook.svg" alt="" className="block size-full" />
      </div>

      <Fogs className="tt-l-fog opacity-0" />

      <Bubble
        src="/figma/transition/bubble-1.svg"
        width={380}
        text={copy.rise}
        left="57.64vw"
        top="27.78vh"
        className="tt-l-bubble-1"
      />
      <Bubble
        src="/figma/transition/bubble-2.svg"
        width={520}
        text={copy.sweep}
        left="61.11vw"
        top="18.89vh"
        className="tt-l-bubble-2"
      />
      <Bubble
        src="/figma/transition/bubble-3.svg"
        width={440}
        text={copy.arrive}
        left="22.92vw"
        top="22.22vh"
        className="tt-l-bubble-3"
      />

      {/* 09.3 */}
      <div className="tt-beat tt-l-welcome absolute left-[6vw] right-[6vw] top-[7vh] [text-shadow:0_0_18px_#ffffffcc] md:left-[56.94vw] md:right-[4vw] md:top-[66.67vh] md:[text-shadow:none]">
        <p className="font-mono text-[12px] tracking-[3px] text-[#17324a] md:text-[14px]">{copy.eyebrow}</p>
        <p className="mt-[8px] max-w-[560px] font-serif text-[30px] italic leading-[normal] tracking-[-1px] text-[#17324a] md:text-[clamp(36px,3.9vw,56px)]">
          {copy.welcome}
        </p>
      </div>

      <Pill look="dark" active="dark" className="tt-pill-a" />
      <Pill look="light" active="dark" className="tt-beat tt-pill-b" />
      <Pill look="light" active="light" className="tt-beat tt-pill-c" />
    </>
  );
}
