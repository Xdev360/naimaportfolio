"use client";
/* eslint-disable @next/next/no-img-element */

import Sym from "@/components/ui/Sym";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTheme } from "@/components/site/ThemeProvider";
import { COVER_LEAVING_EVENT } from "./HeroPoster";
import { playSfx, say, setSfxEnabled, startOcean } from "@/lib/sfx";
import "./home.css";

const A = "/figma/home";
const C = "/figma/cover";
const SEEN_KEY = "home-cover-seen";
const STAGE_W = 1440;
const STAGE_H = 1024;
const LEAVE_MS = 1300;

type Phase = "checking" | "shown" | "leaving" | "done";
type Choice = "sound" | "silent" | "skip";

/* ------------------------------------------------------------------ */

/**
 * Cover intro (Figma 235:4808 desktop, 339:26731 mobile).
 * Shown over Home once per browser session. Renders nothing until sessionStorage is read.
 * The 1440 × 1024 scene is scaled to cover the viewport; the corner controls sit on the viewport.
 */
export default function HomeCover() {
  const { theme, switchTheme } = useTheme();
  const [phase, setPhase] = useState<Phase>("checking");
  const [scale, setScale] = useState(1);
  const rootRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const stopOcean = useRef<(() => void) | null>(null);
  const timer = useRef<number | undefined>(undefined);

  // First visit this session? (A deep link to a chapter skips the cover.)
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = false;
    }
    if (window.location.hash) seen = true;
    if (seen) delete document.documentElement.dataset.cover;
    setPhase(seen ? "done" : "shown");
  }, []);

  // Keep the scene covering the viewport.
  useEffect(() => {
    if (phase === "done" || phase === "checking") return;
    const fit = () => setScale(Math.max(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [phase]);

  // While the cover is up: lock page scroll and make the page behind it inert.
  useEffect(() => {
    if (phase !== "shown") return;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    html.dataset.cover = "up"; // the art behind it holds still (home.css)
    window.scrollTo(0, 0);
    const behind = Array.from(document.body.children).filter(
      (el) => el !== rootRef.current && !el.hasAttribute("inert") && el.tagName !== "SCRIPT",
    );
    behind.forEach((el) => el.setAttribute("inert", ""));
    primaryRef.current?.focus({ preventScroll: true });
    return () => {
      html.style.overflow = prevOverflow;
      delete html.dataset.cover;
      behind.forEach((el) => el.removeAttribute("inert"));
    };
  }, [phase]);

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    window.clearTimeout(ringTimer.current);
    stopOcean.current?.();
  }, []);

  // Easter eggs on the speech bubbles.
  const [yoKey, setYoKey] = useState(0);
  const [ringing, setRinging] = useState(false);
  const ringTimer = useRef<number | undefined>(undefined);
  const sayYo = useCallback(() => {
    setYoKey((k) => k + 1);
    playSfx("pop");
    say("よし、行くぞ！", { lang: "ja-JP", pitch: 1.5, rate: 1.15, delayMs: 60, fallback: "Yosh, ikuzo!" });
  }, []);
  const ringSnail = useCallback(() => {
    if (ringing) return;
    setRinging(true);
    playSfx("denDen");
    say("もしもし？", { lang: "ja-JP", pitch: 1.1, rate: 1, delayMs: 2500, fallback: "Moshi moshi?" });
    ringTimer.current = window.setTimeout(() => setRinging(false), 2300);
  }, [ringing]);

  const leave = useCallback(
    (choice: Choice) => {
      if (phase !== "shown") return;
      if (choice === "sound") {
        setSfxEnabled(true);
        stopOcean.current ??= startOcean();
      } else if (choice === "silent") {
        setSfxEnabled(false);
      }
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* private mode: the cover may show again next visit */
      }
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setPhase("leaving");
      window.dispatchEvent(new Event(COVER_LEAVING_EVENT));
      timer.current = window.setTimeout(
        () => {
          setPhase("done");
          window.scrollTo({ top: 0 });
          document.getElementById("home-hero")?.focus({ preventScroll: true });
        },
        reduced ? 0 : LEAVE_MS,
      );
    },
    [phase],
  );

  // Escape skips the intro.
  useEffect(() => {
    if (phase !== "shown") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") leave("skip");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, leave]);

  if (phase === "checking" || phase === "done") return null;

  const nextIsland = theme === "light" ? "Thriller Bark (night)" : "Skypiea (day)";

  return (
    <>
      {createPortal(
        <div
          ref={rootRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-cover-title"
          className={`home-cover fixed inset-0 z-[90] overflow-hidden bg-[linear-gradient(180deg,#3c8aee,#99d7fc)] font-serif ${
            phase === "leaving" ? "home-cover-leaving" : ""
          }`}
        >
          {/* ---------- Scene: 1440 × 1024, scaled to cover ---------- */}
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2"
            style={{ width: STAGE_W, height: STAGE_H, transform: `translate(-50%, -50%) scale(${scale})` }}
          >
            <div className="absolute inset-0 overflow-hidden">
              <img src={`${A}/cover-sky.webp`} alt="" fetchPriority="high" className="absolute left-[0.01%] top-[-45.6%] block h-[145.63%] w-full max-w-none" />
              <div className="absolute inset-0 bg-gradient-to-b from-[#00000033] from-[38.942%] to-[#ffffff33]" />
            </div>
            {/* Dusk tint; stronger at night */}
            <div
              className="absolute inset-0 dark:opacity-0"
              style={{
                background:
                  "linear-gradient(150.52deg, rgba(23,22,47,0) 14.286%, rgba(42,42,110,0) 42.857%, rgba(59,47,122,0.45) 65.714%, rgba(23,22,47,0.88) 85.714%)",
              }}
            />
            <div
              className="absolute inset-0 hidden dark:block"
              style={{
                background:
                  "linear-gradient(150.52deg, rgba(23,22,47,0.55) 0%, rgba(42,42,110,0.5) 40%, rgba(59,47,122,0.7) 65.714%, rgba(12,11,30,0.94) 90%)",
              }}
            />

            {/* Log-pose rings (rotate very slowly; the marker rides the middle ring) */}
            <img src={`${C}/ring-1140.webp`} alt="" className="home-spin-360 absolute left-[150px] top-[-71.96px] block size-[1140px] max-w-none" />
            <div className="home-spin-240 absolute left-[280px] top-[58.04px] size-[880px]">
              <img src={`${C}/ring-880.webp`} alt="" className="block size-full max-w-none" />
              <img src={`${C}/marker.svg`} alt="" className="absolute left-[434px] top-[-6px] block size-[12px] max-w-none" />
            </div>
            <img src={`${C}/ring-620.webp`} alt="" className="home-spin-300r absolute left-[410px] top-[188.04px] block size-[620px] max-w-none" />

            {/* Bubbles */}
            <img src={`${C}/bubbles.svg`} alt="" className="home-float absolute left-[505px] top-[777px] block size-[81px] max-w-none md:left-[171px] md:top-[806px]" />
            <img src={`${C}/bubbles.svg`} alt="" className="home-float-slow absolute left-[847px] top-[407px] block size-[81px] max-w-none [animation-delay:-2s] md:left-[1179px] md:top-[392px]" />
            <img src={`${C}/bubbles.svg`} alt="" className="home-float absolute left-[500px] top-[281px] block size-[81px] max-w-none [animation-delay:-4s] md:left-[18px] md:top-[262px]" />

            {/* Ship */}
            <div className="home-cover-sail absolute left-[calc(50%-9px)] top-[519px] h-[553px] w-[408px] -translate-x-1/2">
              <img src={`${A}/cover-ship-820.webp`} srcSet={`${A}/cover-ship-560.webp 560w, ${A}/cover-ship-820.webp 820w`} sizes="(max-width: 767px) 320px, 408px" alt="" fetchPriority="high" className="home-ship-bob block size-full max-w-none" />
            </div>

          </div>

          {/* Main action: in the scene's coordinates so it sits by the ship */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2"
            style={{ width: STAGE_W, height: STAGE_H, transform: `translate(-50%, -50%) scale(${scale})` }}
          >
            {/* Speech bubbles: tap "Yo!" for Luffy's hello, tap "Moshi Moshi" and the snail phone rings */}
            <button
              type="button"
              onClick={sayYo}
              aria-label="Yosh, ikuzo! Let’s go"
              className="home-float home-cover-fade home-bubble pointer-events-auto absolute left-[509.7px] top-[679.6px] md:left-[317px] md:top-[739px]"
            >
              <span
                key={yoKey}
                className={`block rounded-[86.757px] bg-[#fffffff2] px-[19.279px] py-[10.516px] text-[22px] italic leading-none text-[#0b2a55] shadow-[0px_7.011px_17.527px_0px_#001a4d40] ${yoKey ? "home-yo" : ""}`}
              >
                Yo! Ready to sail?
              </span>
              {yoKey > 0 && (
                <span key={`b${yoKey}`} aria-hidden className="home-yo-burst">
                  行くぞ!
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={ringSnail}
              aria-label="Ring the snail phone"
              data-ringing={ringing || undefined}
              className="home-float-slow home-cover-fade home-bubble home-denden pointer-events-auto absolute left-[731.8px] top-[509.7px] [animation-delay:-3s] md:left-[737px] md:top-[512px]"
            >
              <span className="home-denden-body block rounded-[86.757px] bg-[#fffffff2] px-[19.279px] py-[10.516px] text-[22px] italic leading-none text-[#0b2a55] shadow-[0px_7.011px_17.527px_0px_#001a4d40]">
                Moshi Moshi
              </span>
              {ringing && (
                <>
                  <span aria-hidden className="home-denden-wave" />
                  <span aria-hidden className="home-denden-wave [animation-delay:0.35s]" />
                  <span aria-hidden className="home-denden-puru">ぷるぷるぷる…</span>
                </>
              )}
            </button>
            <button
              ref={primaryRef}
              type="button"
              onClick={() => leave("sound")}
              className="home-cover-fade pointer-events-auto absolute left-1/2 top-[849.5px] -translate-x-1/2 whitespace-nowrap rounded-[100px] border-[1.5px] border-white bg-white/90 px-[26px] py-[12px] text-[21px] italic leading-none text-[#17334a] shadow-[0_2px_8px_#0d336673] transition-colors hover:bg-white focus-visible:outline-offset-4 md:left-[808.69px] md:top-[782.68px] md:translate-x-0"
            >
              Set sail with sound
            </button>
          </div>

          {/* Title (viewport-anchored so it never crops) */}
          <div className="home-cover-fade pointer-events-none absolute inset-x-0 top-[72px] flex flex-col items-center gap-[14px] px-5 text-center md:top-[88px]">
            <p className="font-mono text-[11.54px] uppercase leading-[1.2] tracking-[2.47px] text-[#fffffff2] md:text-[14px] md:leading-[1.45] md:tracking-[3px]">
              <span className="block md:inline">Naimat’s portfolio</span>
              <span className="hidden md:inline">{"  ·  "}</span>
              <span className="block md:inline">A product designer’s voyage</span>
            </p>
            <h2
              id="home-cover-title"
              className="text-[clamp(88px,31vw,124px)] italic leading-none tracking-[-1.5px] text-white [text-shadow:0_6px_18px_#081a4073] md:text-[150px]"
            >
              Naimat
            </h2>
          </div>

          {/* Corner controls */}
          <button
            type="button"
            onClick={() => leave("skip")}
            className="home-cover-shadow home-cover-fade absolute right-5 top-[34px] font-mono text-[12px] text-white hover:underline md:right-10 md:top-10 md:text-[14px]"
          >
            Skip intro »
          </button>
          <button
            type="button"
            onClick={() => leave("silent")}
            className="home-cover-shadow home-cover-fade absolute bottom-[26px] left-3 rounded-full bg-[#0b2a55]/75 px-[10px] py-[7px] md:bg-transparent md:p-0 font-mono text-[11px] text-white hover:underline md:bottom-[30px] md:left-10 md:text-[13px]"
          >
            Set sail without sound
          </button>
          <button
            type="button"
            onClick={() => switchTheme()}
            aria-label={`Switch island to ${nextIsland}`}
            className="home-cover-shadow home-cover-fade absolute bottom-[26px] right-3 rounded-full bg-[#0b2a55]/75 px-[10px] py-[7px] md:bg-transparent md:p-0 font-mono text-[11px] text-white hover:underline md:bottom-[30px] md:right-10 md:text-[13px]"
          >
            <Sym>Skypiea ⟷ Thriller Bark</Sym>
          </button>
        </div>,
        document.body,
      )}
    </>
  );
}
