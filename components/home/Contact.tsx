"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import Snail from "@/components/art/Snail";
import SnailForm from "@/components/site/SnailForm";
import { GlyphDivider, VoyageRoute } from "@/components/ui";
import { playSfx } from "@/lib/sfx";
import { EMAIL, socials } from "@/lib/site";

const A = "/figma/home";
const RING_MS = 2300;

/** Contact · the transponder snail. It rings when the section scrolls into view, and again when a message is sent. */
export default function Contact() {
  const snailRef = useRef<HTMLDivElement>(null);
  const [ringing, setRinging] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const copyEmail = () => {
    navigator.clipboard?.writeText(EMAIL).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      },
      () => {},
    );
  };

  const ring = useCallback((volume = 0.5) => {
    setRinging(true);
    playSfx("denDen", { volume, minGapMs: RING_MS });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setRinging(false), RING_MS);
  }, []);

  useEffect(() => {
    const el = snailRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && ring(), { threshold: 0.7 });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer.current);
    };
  }, [ring]);

  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-heading" className="relative scroll-mt-[60px] outline-none md:scroll-mt-[72px]">
      {/* Backgrounds: one plate that covers the section */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(transparent,black_160px)]">
        <div className="absolute inset-0">
          {/* Skypiea */}
          <div className="absolute inset-0 overflow-hidden dark:hidden">
            <img
              src={`${A}/contact-skypiea.webp`}
              alt=""
              loading="lazy"
              className="absolute inset-0 block size-full max-w-none object-cover object-[70%_100%]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#bfe0f8] via-[#bfe0f8cc] via-[45%] to-[#bfe0f800] dark:hidden" />

          {/* Thriller Bark */}
          <div className="absolute inset-0 hidden dark:block">
            <img src={`${A}/contact-forest.webp`} alt="" loading="lazy" className="absolute inset-0 block size-full max-w-none object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#241b52] via-[#241b5299] via-[45%] to-[#241b5200]" />
            <img src={`${A}/contact-forest-fog.svg`} alt="" className="absolute inset-x-0 top-0 block h-[102.9%] w-full max-w-none" />
          </div>
        </div>
        <div className="absolute left-1/2 top-0 hidden h-full w-[1440px] -translate-x-1/2 dark:block">
          <img
            src={`${A}/ghost-contact.svg`}
            alt=""
            className="fx-ghost absolute left-[200px] top-[150px] hidden h-[65px] w-[50px] max-w-none md:block"
          />
        </div>
      </div>

      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[-89px] z-10 hidden -translate-x-1/2 md:block">
        <VoyageRoute height={186} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1160px] px-5 pb-[72px] pt-[70px] md:pb-[110px] md:pt-[120px]">
        <div className="flex flex-col items-center gap-[12px] text-center md:gap-[18px]">
          <p className="font-mono text-[12px] leading-[1.45] tracking-[3px] text-gold md:text-[13px]">ROOM ON THE SHIP · HIRE ME NOW</p>
          <GlyphDivider className="hidden md:flex" />
          <h2 id="contact-heading" className="font-serif text-[48px] italic leading-[1.1] tracking-[-1.5px] text-ink md:text-[84px] md:leading-none">
            Got a big idea?
          </h2>
          <p className="font-serif text-[20px] italic leading-[1.45] text-ink md:text-[28px]">Let&apos;s build it without a ceiling.</p>
        </div>

        <div className="mx-auto mt-[28px] grid max-w-[560px] items-center gap-[26px] md:mt-[48px] lg:max-w-none lg:grid-cols-[1fr_520px] lg:gap-[64px]">
          <div className="flex flex-col items-center gap-[20px] text-center">
            <div ref={snailRef} data-ringing={ringing} className="text-gold">
              <Snail className="h-auto w-[230px] md:w-[330px]" />
            </div>
            {/* One card for every other way to reach me: email on top, socials along the bottom */}
            <div className="w-full max-w-[440px] border-[1.5px] border-ink/40 bg-surface">
              <div className="flex items-center justify-between gap-[14px] px-[18px] py-[16px] text-left md:px-[22px]">
                <div className="min-w-0">
                  <p className="font-mono text-[12px] uppercase tracking-[2px] text-gold">Prefer email?</p>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="mt-[4px] block select-text break-words font-serif text-[18px] leading-[1.3] text-ink underline-offset-4 hover:underline md:text-[21px]"
                  >
                    {EMAIL}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="min-w-[78px] shrink-0 border-[1.5px] border-ink/70 px-[12px] py-[10px] font-mono text-[13px] leading-none text-ink transition-colors hover:bg-ink hover:text-surface"
                >
                  {copied ? "Copied" : "Copy"}
                  <span className="sr-only"> email address</span>
                </button>
              </div>
              <ul className="flex divide-x divide-ink/25 border-t border-ink/25">
                {socials
                  .filter((s) => s.href.startsWith("http"))
                  .map((s) => (
                    <li key={s.key} className="flex-1">
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block px-[8px] py-[14px] text-center font-mono text-[14px] leading-none text-ink transition-colors hover:bg-ink hover:text-surface"
                      >
                        {s.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          </div>

          <div className="border-[1.5px] border-ink/40 bg-surface px-[22px] py-[28px] shadow-[0_18px_40px_rgb(var(--ink)/0.16)] md:px-[40px] md:py-[40px]">
            <SnailForm onRing={() => ring(0.8)} />
          </div>
        </div>
      </div>
    </section>
  );
}
