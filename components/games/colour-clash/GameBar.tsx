/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { colourClashCopy as copy } from "./content";

/**
 * Game top bar · Figma 155:1397 / 155:1643.
 * "← Back to the Playdeck" · crest + "Colour Clash" · place label + theme toggle.
 */
export default function GameBar({
  isDark,
  onToggleTheme,
  toggleDisabled,
}: {
  isDark: boolean;
  onToggleTheme: () => void;
  toggleDisabled?: boolean;
}) {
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

        <h1 className="flex items-center gap-2 md:gap-[10px]">
          <span className="relative size-[22px] shrink-0 md:size-[26px]">
            <img src="/figma/colour-clash/crest-light.svg" alt="" className="absolute inset-0 block size-full dark:hidden" />
            <img src="/figma/colour-clash/crest-dark.svg" alt="" className="absolute inset-0 hidden size-full dark:block" />
          </span>
          <span className="whitespace-nowrap font-serif text-[22px] italic leading-none text-ink md:text-[28px]">
            {copy.title}
          </span>
        </h1>

        <div className="flex items-center gap-3 justify-self-end md:gap-4">
          <p className="hidden whitespace-nowrap font-mono text-[13px] text-muted lg:block">
            <span className="dark:hidden">{copy.place.light}</span>
            <span className="hidden dark:inline">{copy.place.dark}</span>
          </p>
          <button
            type="button"
            onClick={onToggleTheme}
            disabled={toggleDisabled}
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
