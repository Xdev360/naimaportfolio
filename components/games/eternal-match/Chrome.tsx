"use client";
/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "@/components/site/ThemeProvider";
import { eternalMatchCopy as copy } from "./content";

/**
 * Top bar · Figma 310:27197 / 310:27392.
 * "← Back to The Playdeck" · crest + "The Eternal Match" · "Game 002 · <island>" + theme toggle.
 */
export function GameBar() {
  const { theme, switchTheme, transition } = useTheme();
  const isDark = theme === "dark";
  return (
    <header className="relative z-20 bg-surface/[0.85]">
      <div className="grid h-[60px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 md:h-[72px] md:px-10">
        <Link
          href={copy.back.href}
          aria-label={copy.back.label}
          className="justify-self-start whitespace-nowrap font-mono text-[13px] text-muted transition-colors hover:text-ink md:text-[14px]"
        >
          <span aria-hidden>← </span>
          <span className="hidden sm:inline">{copy.back.label}</span>
          <span className="sm:hidden">{copy.back.short}</span>
        </Link>

        <p className="flex items-center gap-2 md:gap-[10px]">
          {/* Same crest artwork as the other game screens (Figma 310:27200 / 310:27395). */}
          <span className="relative size-[22px] shrink-0 md:size-[26px]">
            <img src="/figma/colour-clash/crest-light.svg" alt="" className="absolute inset-0 block size-full dark:hidden" />
            <img src="/figma/colour-clash/crest-dark.svg" alt="" className="absolute inset-0 hidden size-full dark:block" />
          </span>
          <span className="whitespace-nowrap font-serif text-[20px] italic leading-none text-ink sm:text-[22px] md:text-[28px]">
            {copy.title}
          </span>
        </p>

        <div className="flex items-center gap-3 justify-self-end md:gap-4">
          <p className="hidden whitespace-nowrap font-mono text-[13px] text-muted lg:block">
            <span className="dark:hidden">{copy.place.light}</span>
            <span className="hidden dark:inline">{copy.place.dark}</span>
          </p>
          <button
            type="button"
            onClick={() => switchTheme()}
            disabled={!!transition}
            className="relative size-[28px] shrink-0 transition-transform duration-300 hover:rotate-12 hover:scale-105 disabled:opacity-60 md:size-[30px]"
            aria-label={isDark ? "Sail to Skypiea (light theme)" : "Sail to Thriller Bark (dark theme)"}
            title={isDark ? "Sail to Skypiea" : "Sail to Thriller Bark"}
          >
            <span className="absolute inset-[-5.56%_-8.33%_-11.11%_-8.33%]">
              <img src="/figma/shell/toggle-sun.svg" alt="" className="block size-full dark:hidden" />
              <img src="/figma/shell/toggle-moon.svg" alt="" className="hidden size-full dark:block" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

/**
 * Scenery behind the game (fixed to the viewport so long mobile pages don't stretch it).
 * Skypiea: floating islands + 12% white veil (310:27196). Thriller Bark: forest over the top
 * 780/900 of the frame, moon, three ghosts (310:27371–27387). Same images as Colour Clash.
 */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 dark:hidden">
        <Image src="/figma/colour-clash/bg-skypiea.jpg" alt="" fill sizes="100vw" className="object-cover object-[70%_50%]" />
        <div className="absolute inset-0 bg-white/[0.12]" />
      </div>

      <div className="absolute inset-0 hidden dark:block">
        <div className="absolute inset-x-0 top-0 h-[86.67%] overflow-hidden [mask-image:linear-gradient(to_bottom,black_80%,transparent)]">
          <div className="absolute inset-[-29.42%_-16.64%_-10.58%_-18.17%]">
            <Image src="/figma/colour-clash/bg-thriller-bark.jpg" alt="" fill sizes="135vw" className="object-cover" />
          </div>
        </div>
        <img
          src="/figma/colour-clash/moon.svg"
          alt=""
          className="absolute right-[-30px] top-[-30px] size-[150px] max-w-none md:right-[40px] md:top-[-50px] md:size-[300px]"
        />
        <img
          src="/figma/colour-clash/ghost-1.svg"
          alt=""
          className="absolute left-[6.25%] top-[22.2%] h-[51px] w-[39px] max-w-none animate-bob-slow md:h-[72.8px] md:w-[56px]"
        />
        <img
          src="/figma/colour-clash/ghost-2.svg"
          alt=""
          className="absolute left-[86.8%] top-[57.8%] h-[42px] w-[32px] max-w-none animate-bob md:h-[59.8px] md:w-[46px]"
        />
        <img
          src="/figma/colour-clash/ghost-3.svg"
          alt=""
          className="absolute left-[13.9%] top-[71.1%] h-[36px] w-[28px] max-w-none animate-bob-slow md:h-[52px] md:w-[40px]"
        />
      </div>
    </div>
  );
}
