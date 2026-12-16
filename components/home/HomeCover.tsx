"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTheme } from "@/components/site/ThemeProvider";
import "./home.css";

const A = "/figma/home";
const C = "/figma/cover";
const SEEN_KEY = "home-cover-seen";
const STAGE_W = 1440;
const STAGE_H = 1024;
const LEAVE_MS = 1300;

type Phase = "checking" | "shown" | "leaving" | "done";
type Sound = "off" | "on" | "muted";

/* ------------------------------------------------------------------ */
/* Ocean ambience · filtered noise with a slow swell (no audio files)  */
/* ------------------------------------------------------------------ */

type Ambience = { setMuted: (muted: boolean) => void; close: () => void };

const LEVEL = 0.07;

function createAmbience(): Ambience | null {
  const Ctx =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();

  // 4 seconds of white noise, looped (white noise loops without an audible seam).
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  // Low-pass → distant surf. Its cutoff drifts slowly so waves "break".
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 480;
  filter.Q.value = 0.6;
  const drift = ctx.createOscillator();
  drift.frequency.value = 0.06;
  const driftDepth = ctx.createGain();
  driftDepth.gain.value = 220;
  drift.connect(driftDepth).connect(filter.frequency);

  // Swell: amplitude rises and falls every ~11 s.
  const swell = ctx.createGain();
  swell.gain.value = 0.6;
  const swellLfo = ctx.createOscillator();
  swellLfo.frequency.value = 0.09;
  const swellDepth = ctx.createGain();
  swellDepth.gain.value = 0.4;
  swellLfo.connect(swellDepth).connect(swell.gain);

  const master = ctx.createGain();
  master.gain.value = 0;
  noise.connect(filter).connect(swell).connect(master).connect(ctx.destination);
  noise.start();
  drift.start();
  swellLfo.start();
  master.gain.linearRampToValueAtTime(LEVEL, ctx.currentTime + 3);

  return {
    setMuted(muted) {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(muted ? 0 : LEVEL, t + 0.6);
      if (!muted && ctx.state === "suspended") void ctx.resume();
    },
    close() {
      void ctx.close();
    },
  };
}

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
  const [sound, setSound] = useState<Sound>("off");
  const rootRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const ambience = useRef<Ambience | null>(null);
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
    window.scrollTo(0, 0);
    const behind = Array.from(document.body.children).filter(
      (el) => el !== rootRef.current && !el.hasAttribute("inert") && el.tagName !== "SCRIPT",
    );
    behind.forEach((el) => el.setAttribute("inert", ""));
    primaryRef.current?.focus({ preventScroll: true });
    return () => {
      html.style.overflow = prevOverflow;
      behind.forEach((el) => el.removeAttribute("inert"));
    };
  }, [phase]);

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    ambience.current?.close();
  }, []);

  const leave = useCallback(
    (withSound: boolean) => {
      if (phase !== "shown") return;
      if (withSound && !ambience.current) {
        ambience.current = createAmbience();
        if (ambience.current) setSound("on");
      }
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* private mode: the cover may show again next visit */
      }
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setPhase("leaving");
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
      if (e.key === "Escape") leave(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, leave]);

  const toggleMute = () => {
    const next = sound === "on" ? "muted" : "on";
    ambience.current?.setMuted(next === "muted");
    setSound(next);
  };

  const muteToggle =
    sound !== "off" && phase !== "checking" ? (
      <button
        type="button"
        onClick={toggleMute}
        aria-pressed={sound === "muted"}
        aria-label={sound === "muted" ? "Unmute the ocean sound" : "Mute the ocean sound"}
        className="fixed bottom-5 left-5 z-[70] flex size-11 items-center justify-center rounded-full border border-ink/30 bg-surface/90 text-ink shadow-[0_6px_16px_rgb(var(--ink)/0.18)] backdrop-blur transition-transform hover:-translate-y-0.5"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" strokeLinejoin="round" />
          {sound === "muted" ? (
            <path d="M16 9.5l5 5M21 9.5l-5 5" strokeLinecap="round" />
          ) : (
            <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" strokeLinecap="round" />
          )}
        </svg>
      </button>
    ) : null;

  if (phase === "checking" || phase === "done") return muteToggle;

  const nextIsland = theme === "light" ? "Thriller Bark (night)" : "Skypiea (day)";

  return (
    <>
      {muteToggle}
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
              <img src={`${A}/cover-bg.webp`} alt="" className="absolute left-[0.01%] top-[-45.6%] block h-[145.63%] w-full max-w-none" />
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
            <img src={`${C}/ring-1140.png`} alt="" className="home-spin-360 absolute left-[150px] top-[-71.96px] block size-[1140px] max-w-none" />
            <div className="home-spin-240 absolute left-[280px] top-[58.04px] size-[880px]">
              <img src={`${C}/ring-880.png`} alt="" className="block size-full max-w-none" />
              <img src={`${C}/marker.svg`} alt="" className="absolute left-[434px] top-[-6px] block size-[12px] max-w-none" />
            </div>
            <img src={`${C}/ring-620.png`} alt="" className="home-spin-300r absolute left-[410px] top-[188.04px] block size-[620px] max-w-none" />

            {/* Bubbles */}
            <img src={`${C}/bubbles.svg`} alt="" className="home-float absolute left-[505px] top-[777px] block size-[81px] max-w-none md:left-[171px] md:top-[806px]" />
            <img src={`${C}/bubbles.svg`} alt="" className="home-float-slow absolute left-[847px] top-[407px] block size-[81px] max-w-none [animation-delay:-2s] md:left-[1179px] md:top-[392px]" />
            <img src={`${C}/bubbles.svg`} alt="" className="home-float absolute left-[500px] top-[281px] block size-[81px] max-w-none [animation-delay:-4s] md:left-[18px] md:top-[262px]" />

            {/* Ship */}
            <div className="home-cover-sail absolute left-[calc(50%-9px)] top-[519px] h-[553px] w-[408px] -translate-x-1/2">
              <img src={`${A}/cover-ship.webp`} alt="" className="home-ship-bob block size-full max-w-none" />
            </div>

            {/* Speech bubbles */}
            <p className="home-float home-cover-fade absolute left-[509.7px] top-[679.6px] rounded-[86.757px] bg-[#fffffff2] px-[19.279px] py-[10.516px] text-[22px] italic leading-none text-[#0b2a55] shadow-[0px_7.011px_17.527px_0px_#001a4d40] md:left-[317px] md:top-[739px]">
              Yo! Ready to sail?
            </p>
            <p className="home-float-slow home-cover-fade absolute left-[731.8px] top-[509.7px] rounded-[86.757px] bg-[#fffffff2] px-[19.279px] py-[10.516px] text-[22px] italic leading-none text-[#0b2a55] shadow-[0px_7.011px_17.527px_0px_#001a4d40] [animation-delay:-3s] md:left-[737px] md:top-[512px]">
              Moshi Moshi
            </p>
          </div>

          {/* Main action: in the scene's coordinates so it sits by the ship */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2"
            style={{ width: STAGE_W, height: STAGE_H, transform: `translate(-50%, -50%) scale(${scale})` }}
          >
            <button
              ref={primaryRef}
              type="button"
              onClick={() => leave(true)}
              className="home-cover-fade pointer-events-auto absolute left-1/2 top-[849.5px] -translate-x-1/2 whitespace-nowrap rounded-[100px] border-[1.5px] border-white bg-[#ffffff8c] px-[26px] py-[12px] text-[21px] italic leading-none text-[#17334a] shadow-[0_2px_8px_#0d336673] transition-colors hover:bg-white/90 focus-visible:outline-offset-4 md:left-[808.69px] md:top-[782.68px] md:translate-x-0"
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
            onClick={() => leave(false)}
            className="home-cover-shadow home-cover-fade absolute right-5 top-[34px] font-mono text-[12px] text-white hover:underline md:right-10 md:top-10 md:text-[14px]"
          >
            Skip intro »
          </button>
          <button
            type="button"
            onClick={() => leave(false)}
            className="home-cover-shadow home-cover-fade absolute bottom-[34px] left-5 font-mono text-[11px] text-white hover:underline md:bottom-[30px] md:left-10 md:text-[13px]"
          >
            Set sail without sound
          </button>
          <button
            type="button"
            onClick={() => switchTheme()}
            aria-label={`Switch island to ${nextIsland}`}
            className="home-cover-shadow home-cover-fade absolute bottom-[34px] right-5 font-mono text-[11px] text-white hover:underline md:bottom-[30px] md:right-10 md:text-[13px]"
          >
            Skypiea ⟷ Thriller Bark
          </button>
        </div>,
        document.body,
      )}
    </>
  );
}
