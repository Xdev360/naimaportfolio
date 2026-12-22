/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import { ThemeGlyph } from "@/components/ui";

/** Gold rule · sun/moon · gold rule (full-strength gold, as on the treasure frames). */
export function GoldDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden>
      <span className="h-px w-[90px] bg-gold" />
      <ThemeGlyph />
      <span className="h-px w-[90px] bg-gold" />
    </div>
  );
}

/** Wax seal with a number · 64px on the list cards, 44px on the voyage steps. */
export function WaxSeal({ number, size = "lg", className = "" }: { number: string; size?: "lg" | "sm"; className?: string }) {
  const s =
    size === "lg"
      ? "size-[64px] text-[22px]"
      : "size-[44px] text-[15px]";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#fbf7efb3] bg-[rgb(var(--gold-text))] font-mono leading-none text-btn-fg ${s} ${className}`}
      aria-hidden
    >
      {number}
    </span>
  );
}

/** Pill used for the section index and the project switcher (Figma "chip 0X"). */
export function Chip({
  number,
  label,
  active = false,
  href,
  ariaCurrent,
}: {
  number: string;
  label: ReactNode;
  active?: boolean;
  href: string;
  ariaCurrent?: "page";
}) {
  return (
    <a
      href={href}
      aria-current={ariaCurrent}
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-[20px] border px-[14px] py-[7px] leading-none transition-colors duration-200 ${
        active
          ? "border-gold bg-[rgb(var(--gold-text))] text-btn-fg"
          : "border-gold/50 text-ink hover:border-gold hover:bg-gold/10"
      }`}
    >
      <span className={`font-mono text-[11px] tracking-[1px] ${active ? "" : "text-gold"}`}>{number}</span>
      <span className="font-serif text-[17px] italic leading-[22px]">{label}</span>
    </a>
  );
}

/** Dark-theme fog bands that drift over the Thriller Bark sky (Figma "Fog"). */
export function Fog() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden dark:block" aria-hidden>
      <img src="/figma/treasure/fog-dark.svg" alt="" className="size-full max-w-none object-fill" />
    </div>
  );
}
