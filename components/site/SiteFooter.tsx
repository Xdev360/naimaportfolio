"use client";

/* eslint-disable @next/next/no-img-element */
import Sym from "@/components/ui/Sym";
import Link from "next/link";
import JollyRoger from "@/components/art/JollyRoger";
import { navItems, site, socials } from "@/lib/site";
import { PONEGLYPH_EVENT, StoneCarving } from "./Poneglyph";
import { useTheme } from "./ThemeProvider";

/** Figma "Footer" · 201:2999 (Skypiea) / 201:3227 (Thriller Bark). */
export default function SiteFooter() {
  const { setContactOpen } = useTheme();
  const mapLinks = navItems.filter((item) => item.href !== "#contact");

  return (
    <footer className="bg-surface">
      <div className="mx-auto flex max-w-page flex-col gap-[44px] px-6 pb-[36px] pt-[64px] md:px-[80px]">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:flex lg:items-start lg:justify-between">
          <div className="flex flex-col gap-4 lg:w-[360px]">
            <div className="flex items-center gap-3">
              <JollyRoger className="size-[52px] shrink-0" />
              <p className="font-serif text-[42px] italic leading-none text-ink">{site.name}</p>
            </div>
            <p className="max-w-[340px] font-serif text-[19px] leading-[27px] text-muted">{site.tagline}</p>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-[10px]">
            <p className="font-mono text-[12px] tracking-[3px] text-gold">THE MAP</p>
            {mapLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="w-fit font-serif text-[22px] italic text-ink decoration-gold/60 underline-offset-4 hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-[14px]">
            <p className="font-mono text-[12px] tracking-[3px] text-gold">FIND ME</p>
            <div className="flex flex-wrap gap-3">
              {socials
                .filter((s) => s.href)
                .map((s) => {
                  const icon = (
                    <span className="relative size-5">
                      <img src={`/figma/shell/icon-${s.key}-light.svg`} alt="" className="absolute inset-0 size-full dark:hidden" />
                      <img
                        src={`/figma/shell/icon-${s.key}-dark.svg`}
                        alt=""
                        className="absolute inset-0 hidden size-full dark:block"
                      />
                    </span>
                  );
                  const cls =
                    "flex size-[46px] items-center justify-center rounded-full border-[1.5px] border-ink/40 transition-colors hover:border-gold hover:bg-gold/10";
                  return s.key === "mail" ? (
                    <button key={s.key} type="button" className={cls} aria-label={s.label} onClick={() => setContactOpen(true)}>
                      {icon}
                    </button>
                  ) : (
                    <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={s.label}>
                      {icon}
                    </a>
                  );
                })}
            </div>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="w-fit text-left font-mono text-[13px] text-muted hover:text-ink"
            >
              Got a big idea? Send a message.
            </button>
          </div>

          <div className="flex flex-col items-start gap-[10px] lg:items-center">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex size-[60px] items-center justify-center rounded-full bg-btn-bg transition-transform hover:-translate-y-1"
              aria-label="Back to top"
            >
              <span className="relative size-[26px]">
                <img loading="lazy" src="/figma/shell/icon-up-light.svg" alt="" className="absolute inset-0 size-full dark:hidden" />
                <img loading="lazy" src="/figma/shell/icon-up-dark.svg" alt="" className="absolute inset-0 hidden size-full dark:block" />
              </span>
            </button>
            <p className="font-mono text-[12px] text-muted">Back to top</p>
          </div>
        </div>

        <div className="h-px w-full bg-ink/25 dark:bg-white/20" />

        <div className="flex flex-col gap-2 font-mono text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Abuja, Nigeria · {site.name} · {site.year}
          </p>
          <Link href="/#champion" className="w-fit text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
            <Sym>Check the champion ♛</Sym>
          </Link>
          <div className="flex items-center gap-[14px]">
            <p>Product designer · UI/UX · Brand identity</p>
            {/* Shh */}
            <button
              type="button"
              aria-label="An old carved stone"
              onClick={() => window.dispatchEvent(new Event(PONEGLYPH_EVENT))}
              className="flex size-[28px] shrink-0 items-center justify-center rounded-[3px] bg-[#34455f] text-[#8fa6c8] opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100"
            >
              <StoneCarving rows={2} cols={2} className="size-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
