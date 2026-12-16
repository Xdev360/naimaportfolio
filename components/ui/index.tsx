import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Buttons · Figma "Button / Primary" + "Button / Ghost" (154:1240/42) */
/* ------------------------------------------------------------------ */

type ButtonVariant = "primary" | "ghost";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-[2px] px-[28px] py-[14px] font-mono text-[16px] leading-none whitespace-nowrap transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:pointer-events-none";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-btn-bg text-btn-fg hover:shadow-[0_6px_16px_rgb(var(--ink)/0.25)]",
  ghost: "border-[1.5px] border-ink/70 text-ink hover:bg-ink/5",
};

export function buttonClass(variant: ButtonVariant = "primary", className = "") {
  return `${buttonBase} ${buttonVariants[variant]} ${className}`;
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}

/* ------------------------------------------------------------------ */
/* Eyebrow · Special Elite caps with wide tracking                     */
/* ------------------------------------------------------------------ */

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-mono text-[13px] uppercase tracking-[3px] text-gold ${className}`}>{children}</p>;
}

/* ------------------------------------------------------------------ */
/* Divider glyph · sun in Skypiea, moon in Thriller Bark (219:2940)    */
/* ------------------------------------------------------------------ */

export function ThemeGlyph({ className = "size-[18px]" }: { className?: string }) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/figma/shell/glyph-sun.svg" alt="" className="absolute inset-[-2.78%] max-w-none dark:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/figma/shell/glyph-moon.svg"
        alt=""
        className="absolute inset-[-21.86%_-19.98%_-22.22%_-22.22%] hidden max-w-none dark:block"
      />
    </span>
  );
}

export function GlyphDivider({ width = 90, className = "" }: { width?: number; className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="h-px bg-gold/60" style={{ width }} />
      <ThemeGlyph />
      <span className="h-px bg-gold/60" style={{ width }} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter header · "LOG 03 / ─☀─ / Word from the crew / subtitle"     */
/* Figma 154:1429. Title 60px desktop, scales down on mobile.          */
/* ------------------------------------------------------------------ */

export function ChapterHeader({
  log,
  title,
  subtitle,
  as: Tag = "h2",
  className = "",
}: {
  log: string;
  title: ReactNode;
  subtitle?: ReactNode;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <header className={`flex flex-col items-center gap-[14px] text-center ${className}`}>
      <Eyebrow>{log}</Eyebrow>
      <GlyphDivider />
      <Tag className="font-serif text-[40px] italic leading-[1.1] tracking-[-1px] text-ink md:text-[60px]">{title}</Tag>
      {subtitle && <p className="max-w-[660px] font-serif text-[18px] text-muted md:text-[20px]">{subtitle}</p>}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Voyage route · dotted vertical line + waypoint between chapters     */
/* Figma 219:2999 (170px tall, centred)                                */
/* ------------------------------------------------------------------ */

export function VoyageRoute({ height = 170, className = "" }: { height?: number; className?: string }) {
  return (
    <div className={`flex flex-col items-center ${className}`} aria-hidden>
      <span className="size-[6px] rounded-full bg-gold" />
      <span className="w-0 border-l border-dashed border-gold/60" style={{ height }} />
    </div>
  );
}

/* Page width wrapper matching the 1440 frames' 80px gutters. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-page px-5 md:px-10 lg:px-20 ${className}`}>{children}</div>;
}
