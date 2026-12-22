"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { playSfx, setThemeCueEnabled, themeCueEnabled } from "@/lib/sfx";
import { navItems, type NavItem } from "@/lib/site";
import { useTheme, type Theme } from "./ThemeProvider";
import WantedPoster from "./menu/WantedPoster";
import { MENU_CLOSE_MS, fibres, menuCopy, stains } from "./menu/menuData";
import "./menu/menu.css";

/**
 * The Log Pose — treasure-bottle menu.
 * Figma: 07.1 bottle tapped 161:1770 · 07.2 scroll unrolling 161:1974 · 07.3 scroll open 161:2309
 * (Thriller Bark 161:2670 · 161:3213 · 161:3887). Wanted poster 161:1768.
 *
 * Opening plays bottle pop → rolled scroll → scroll unrolls between its rods; closing rolls it back up.
 * `open` is owned by SiteChrome (header bottle button, or the "open-log-pose" window event).
 */

type Phase = "closed" | "open" | "closing";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const OPENER = '[aria-controls="log-pose-menu"]';

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function BottleMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { theme, switchTheme, setContactOpen } = useTheme();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("closed");
  const [needle, setNeedle] = useState(0);
  const [cueOn, setCueOn] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  /** Where focus goes once the scroll is rolled up: the bottle button, or nowhere (we moved it on purpose). */
  const restoreFocus = useRef(true);
  const scrollLock = useRef<{ overflow: string; paddingRight: string } | null>(null);

  // ---- Body scroll lock -------------------------------------------------
  const lockScroll = useCallback(() => {
    if (scrollLock.current) return;
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    scrollLock.current = { overflow: html.style.overflow, paddingRight: html.style.paddingRight };
    html.style.overflow = "hidden";
    if (gap > 0) html.style.paddingRight = `${gap}px`;
  }, []);

  const unlockScroll = useCallback(() => {
    if (!scrollLock.current) return;
    const html = document.documentElement;
    html.style.overflow = scrollLock.current.overflow;
    html.style.paddingRight = scrollLock.current.paddingRight;
    scrollLock.current = null;
  }, []);

  // ---- Phase machine ----------------------------------------------------
  useEffect(() => {
    if (open) {
      opener.current = document.activeElement as HTMLElement | null;
      restoreFocus.current = true;
      setNeedle(0);
      setCueOn(themeCueEnabled());
      setPhase("open");
      playSfx("cork");
      const t = window.setTimeout(() => playSfx("unroll"), 260);
      return () => window.clearTimeout(t);
    }
    if (wasOpen.current) playSfx("unroll", { volume: 0.6 });
    setPhase((p) => (p === "closed" ? p : "closing"));
  }, [open]);

  const wasOpen = useRef(false);
  useEffect(() => {
    wasOpen.current = phase === "open";
  }, [phase]);

  useEffect(() => {
    if (phase === "open") {
      lockScroll();
      return;
    }
    unlockScroll();
    if (phase !== "closing") return;
    const timer = window.setTimeout(
      () => {
        setPhase("closed");
        if (restoreFocus.current) {
          const target = document.querySelector<HTMLElement>(OPENER) ?? opener.current;
          target?.focus({ preventScroll: true });
        }
      },
      prefersReducedMotion() ? 0 : MENU_CLOSE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase, lockScroll, unlockScroll]);

  useEffect(() => unlockScroll, [unlockScroll]);

  // ---- Focus: move in, trap, Escape closes ------------------------------
  useEffect(() => {
    if (phase !== "open") return;
    const root = rootRef.current;
    root?.querySelector<HTMLElement>("[data-lp-first]")?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !root) return;
      const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (!active || !root.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [phase, onClose]);

  // ---- Compass needle points at the hovered / focused row ---------------
  const aimAt = (el: HTMLElement) => {
    const seal = sealRef.current;
    if (!seal) return;
    const s = seal.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - (s.left + s.width / 2);
    const dy = r.top + r.height / 2 - (s.top + s.height / 2);
    setNeedle(Math.round((Math.atan2(dx, -dy) * 180) / Math.PI));
  };

  // ---- Actions ----------------------------------------------------------
  const handleNav = (event: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    const [path, hash] = item.href.split("#");
    const targetPath = path || pathname;
    if (targetPath !== pathname) {
      // New page: let next/link navigate; focus starts fresh there.
      restoreFocus.current = false;
      onClose();
      return;
    }
    // Same page: roll up and sail to the section (or the top).
    event.preventDefault();
    unlockScroll();
    onClose();
    const smooth = prefersReducedMotion() ? "auto" : "smooth";
    const target = hash ? document.getElementById(hash) : null;
    if (target) {
      restoreFocus.current = false;
      window.history.replaceState(null, "", `#${hash}`);
      target.scrollIntoView({ behavior: smooth, block: "start" });
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: smooth });
    }
  };

  const handleContact = () => {
    restoreFocus.current = false; // the contact dialog takes focus
    onClose();
    setContactOpen(true);
  };

  const handleTheme = (to: Theme) => {
    onClose();
    if (to !== theme) window.setTimeout(() => switchTheme(to), prefersReducedMotion() ? 0 : 220);
  };

  if (phase === "closed") return null;

  const rowClass =
    "group flex w-full items-center gap-[10px] py-[8px] text-left outline-none md:gap-[14px] md:py-[4px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8e2a1b]";

  const rowInner = (item: NavItem) => (
    <>
      <span className="w-[30px] shrink-0 font-mono text-[13px] text-[#7a4a08] md:w-[44px] md:text-[15px]">
        {item.numeral}
      </span>
      <span className="flex min-w-0 flex-col items-start leading-[normal] md:shrink-0">
        <span className="font-serif text-[24px] italic min-[360px]:text-[26px] text-[#3a2412] transition-colors group-hover:text-[#8e2a1b] md:text-[34px]">
          {item.label}
        </span>
        <span className="font-mono text-[11px] text-[#6b4b2e] md:text-[12px]">{item.hint}</span>
      </span>
      <span aria-hidden className="h-[2px] min-w-[12px] flex-1 border border-dashed border-[#6b44238c]" />
      <span
        aria-hidden
        className="font-mono text-[16px] text-[#8e2a1b] transition-transform group-hover:translate-x-1 group-focus-visible:translate-x-1 md:text-[18px]"
      >
        →
      </span>
    </>
  );

  return (
    <div
      id="log-pose-menu"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-pose-title"
      data-phase={phase}
      inert={phase === "closing"}
      className="lp-root fixed inset-0 z-[80] overflow-hidden"
    >
      {/* World backdrop: Skypiea sky / Thriller Bark night */}
      <div aria-hidden className="lp-backdrop absolute inset-0" onClick={onClose}>
        <img
          src="/figma/menu/bg-light.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover dark:hidden"
        />
        <div className="absolute inset-0 bg-white/[0.12] dark:hidden" />
        <img
          src="/figma/menu/bg-dark.jpg"
          alt=""
          className="absolute inset-0 hidden size-full object-cover dark:block"
        />
        <div className="absolute inset-0 bg-[#0e2a4459] dark:bg-[#05020e8c]" />
      </div>

      {/* Scroll */}
      <div className="pointer-events-none absolute inset-0 flex justify-center pt-[84px] xl:pt-[20px]">
        <div className="lp-scroll relative">
          <img src="/figma/menu/scroll-rod-rolled.svg" alt="" aria-hidden className="lp-rolled" />

          <div className="lp-body">
            <div className="lp-parchment pointer-events-auto absolute bottom-[42px] left-[24px] right-[24px] top-[30px] overflow-clip shadow-[0px_18px_30px_0px_#00000066]">
              {/* paper texture */}
              <div aria-hidden className="pointer-events-none absolute inset-0">
                {stains.map((s) => (
                  <div
                    key={s.src}
                    className="absolute"
                    style={{ left: s.left, top: s.top, width: s.width, height: s.height }}
                  >
                    <div className="absolute" style={{ inset: s.inset }}>
                      <img src={s.src} alt="" className="block size-full max-w-none" />
                    </div>
                  </div>
                ))}
                {fibres.map((top) => (
                  <div key={top} className="absolute left-[26px] right-[26px] h-px bg-[#6b44230d]" style={{ top }} />
                ))}
              </div>

              {/* Wanted poster (desktop) */}
              <div className="pointer-events-none absolute right-[29px] top-[127px] hidden h-[385.765px] w-[266.201px] items-center justify-center lg:flex">
                <WantedPoster />
              </div>

              <div className="lp-content absolute inset-0 scroll-pb-[44px] overflow-y-auto">
                <div className="flex flex-col items-center gap-[8px] px-[14px] pb-[44px] pt-[28px] md:px-[48px] md:pt-[36px] lg:pb-[20px] lg:pt-[24px] lg:pl-[56px] lg:pr-[340px]">
                  <p className="font-mono text-[12px] tracking-[3px] text-[#7a4a08] md:text-[13px]">{menuCopy.eyebrow}</p>
                  <h2
                    id="log-pose-title"
                    className="whitespace-nowrap font-serif text-[42px] italic leading-[normal] tracking-[-1px] text-[#3a2412] md:text-[56px]"
                  >
                    {menuCopy.title}
                  </h2>
                  <p className="w-[430px] max-w-full text-center font-serif text-[17px] text-[#5a3f26] md:text-[19px]">
                    {menuCopy.subtitle}
                  </p>

                  <nav aria-label="Site" className="w-full pt-[10px]">
                    <ol onMouseLeave={() => setNeedle(0)}>
                      {navItems.map((item, i) => (
                        <li key={item.href} className="border-b border-[#6b44232e]">
                          {item.href === "#contact" ? (
                            <button
                              type="button"
                              className={rowClass}
                              onClick={handleContact}
                              onMouseEnter={(e) => aimAt(e.currentTarget)}
                              onFocus={(e) => aimAt(e.currentTarget)}
                              {...(i === 0 ? { "data-lp-first": "" } : {})}
                            >
                              {rowInner(item)}
                            </button>
                          ) : (
                            <Link
                              href={item.href}
                              className={rowClass}
                              onClick={(e) => handleNav(e, item)}
                              onMouseEnter={(e) => aimAt(e.currentTarget)}
                              onFocus={(e) => aimAt(e.currentTarget)}
                              aria-current={item.href === pathname ? "page" : undefined}
                              {...(i === 0 ? { "data-lp-first": "" } : {})}
                            >
                              {rowInner(item)}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ol>
                  </nav>

                  {/* Day / night: under the poster on wide screens, after the map on phones */}
                  <div className="flex flex-col items-center gap-[8px] pt-[14px] lg:absolute lg:right-[8px] lg:top-[522px] lg:w-[312px] lg:pt-0">
                  <p className="font-mono text-[12px] tracking-[2px] text-[#7a4a08]">DAY OR NIGHT</p>
                  <div role="group" aria-label={menuCopy.themeGroupLabel} className="flex flex-wrap justify-center gap-[10px]">
                    {(
                      [
                        ["light", menuCopy.skypiea],
                        ["dark", menuCopy.thrillerBark],
                      ] as const
                    ).map(([to, label]) => {
                      const active = theme === to;
                      return (
                        <button
                          key={to}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleTheme(to)}
                          className={`whitespace-pre rounded-[2px] border-[1.5px] border-[#3a2412b3] px-[16px] py-[10px] font-mono text-[14px] leading-[normal] transition-colors focus-visible:outline-[#8e2a1b] ${
                            active ? "bg-[#3a2412] text-[#f3e4be]" : "text-[#3a2412] hover:bg-[#3a2412]/10"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={cueOn}
                    onClick={() => {
                      const on = !cueOn;
                      setThemeCueEnabled(on);
                      setCueOn(on);
                      if (on) playSfx("toLight", { volume: 0.8 });
                    }}
                    className="flex items-center gap-[10px] px-[6px] py-[8px] font-mono text-[13px] text-[#3a2412] focus-visible:outline-[#8e2a1b]"
                  >
                    <span
                      aria-hidden
                      className={`relative h-[20px] w-[36px] rounded-full border-[1.5px] border-[#3a2412] transition-colors ${cueOn ? "bg-[#3a2412]" : "bg-transparent"}`}
                    >
                      <span
                        className={`absolute top-[2.5px] size-[12px] rounded-full transition-[left,background-color] ${cueOn ? "left-[19px] bg-[#f3e4be]" : "left-[3px] bg-[#3a2412]"}`}
                      />
                    </span>
                    Sunset and sunrise sound
                  </button>
                  </div>
                </div>
              </div>

              <div aria-hidden className="pointer-events-none absolute inset-0 shadow-[inset_0px_0px_46px_0px_#5c33128c]" />
            </div>

            {/* top rod */}
            <div aria-hidden className="absolute left-0 right-0 top-0 h-[38px]">
              <div className="lp-rod" />
            </div>

            {/* bottom rod + wax seal with compass */}
            <div className="lp-bottom absolute left-0 right-0 top-[calc(100%-38px)] h-[38px]">
              <div aria-hidden className="lp-rod" />
              <div
                ref={sealRef}
                aria-hidden
                className="lp-seal absolute left-[calc(50%-32px)] top-[-26px] size-[64px] rounded-full drop-shadow-[0px_4px_4px_#00000066]"
              >
                <img
                  src="/figma/menu/wax-crest.svg"
                  alt=""
                  className="lp-needle absolute left-[15px] top-[15px] size-[34px]"
                  style={{ transform: `rotate(${needle}deg)` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* The bottle: tap again to roll it back up */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Roll the Log Pose back up (close menu)"
        className="lp-bottle absolute right-[14px] top-[10px] h-[68px] w-[24px] xl:right-[57.78px] xl:top-[40px] xl:h-[176.63px] xl:w-[62.22px]"
      >
        <img loading="lazy" src="/figma/shell/bottle-light.svg" alt="" className="absolute inset-0 size-full dark:hidden" />
        <span className="absolute inset-[-8.66%_-23.77%_-8.76%_-23.77%] hidden dark:block">
          <img loading="lazy" src="/figma/shell/bottle-dark.svg" alt="" className="block size-full" />
        </span>
      </button>

      <p className="lp-hint pointer-events-none absolute bottom-[12px] left-[16px] font-mono text-[11px] tracking-[1.5px] text-[#f3e4be] md:bottom-[33px] md:left-[40px] md:text-[13px]">
        {menuCopy.hint}
      </p>
    </div>
  );
}
