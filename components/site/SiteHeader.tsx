"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useTheme } from "./ThemeProvider";

/**
 * Figma "Nav" · 154:1253 (Skypiea) / 154:1627 (Thriller Bark).
 * 72px bar: place label · centred logo · theme toggle + treasure bottle (menu).
 */
export default function SiteHeader({ onOpenMenu, menuOpen }: { onOpenMenu: () => void; menuOpen: boolean }) {
  const { theme, switchTheme, transition } = useTheme();
  const isDark = theme === "dark";

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-surface/90 backdrop-blur-md dark:border-white/10">
      <div className="relative mx-auto flex h-[60px] max-w-page items-center justify-between px-5 md:h-[72px] md:px-10">
        <p className="hidden font-mono text-[13px] tracking-[1px] text-muted md:block">
          {isDark ? "Thriller Bark · after dark" : "Skypiea · calm skies"}
        </p>

        <Link
          href="/"
          className="flex items-center gap-[10px] transition-opacity hover:opacity-80 md:absolute md:left-1/2 md:-translate-x-1/2"
          aria-label="Naimat, home"
        >
          <span className="relative size-[24px] shrink-0 md:size-[28px]">
            <img src="/figma/shell/logo-light.svg" alt="" className="absolute inset-0 size-full dark:hidden" />
            <img src="/figma/shell/logo-dark.svg" alt="" className="absolute inset-0 hidden size-full dark:block" />
          </span>
          <span className="font-serif text-[26px] italic leading-none text-ink md:text-[30px]">Naimat</span>
        </Link>

        <div className="flex items-center gap-[18px] md:gap-[22px]">
          <button
            type="button"
            onClick={() => switchTheme()}
            disabled={!!transition}
            className="relative size-[32px] shrink-0 transition-transform duration-300 hover:rotate-12 hover:scale-105 md:size-[36px]"
            aria-label={isDark ? "Sail to Skypiea (light theme)" : "Sail to Thriller Bark (dark theme)"}
            title={isDark ? "Sail to Skypiea" : "Sail to Thriller Bark"}
          >
            <span className="absolute inset-[-5.56%_-8.33%_-11.11%_-8.33%]">
              <img src="/figma/shell/toggle-sun.svg" alt="" className="block size-full dark:hidden" />
              <img src="/figma/shell/toggle-moon.svg" alt="" className="hidden size-full dark:block" />
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open the Log Pose menu"
            aria-expanded={menuOpen}
            aria-controls="log-pose-menu"
            className="group flex h-[56px] w-[32px] items-center justify-center md:h-[63.6px] md:w-[35.2px]"
          >
            <span className="relative block h-[54px] w-[19px] rotate-[14deg] transition-transform duration-300 group-hover:animate-sway md:h-[60.262px] md:w-[21.228px]">
              <img src="/figma/shell/bottle-light.svg" alt="" className="absolute inset-0 size-full dark:hidden" />
              <span className="absolute inset-[-8.66%_-23.77%_-8.76%_-23.77%] hidden dark:block">
                <img src="/figma/shell/bottle-dark.svg" alt="" className="block size-full" />
              </span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
