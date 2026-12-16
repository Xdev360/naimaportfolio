"use client";

import { useEffect, useState } from "react";
import type { CvSection } from "@/data/cv";

/**
 * "On this page" index (Figma 285:12341–12353). Highlights the section in view.
 * A section counts as current while it crosses a band ~30% down the viewport.
 */
export default function OnThisPage({ sections, className = "" }: { sections: CvSection[]; className?: string }) {
  const [active, setActive] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-30% 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));

    // The last section is short; once the page bottoms out, it is the current one.
    const onScroll = () => {
      const last = els[els.length - 1];
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && last.getBoundingClientRect().top < window.innerHeight) {
        setActive(last.id);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [sections]);

  return (
    <nav aria-labelledby="cv-index-label" className={className}>
      <p id="cv-index-label" className="font-mono text-[12px] leading-none tracking-[1.68px] text-gold">
        ON THIS PAGE
      </p>
      <ol className="mt-[12px]">
        {sections.map((s, i) => {
          const current = s.id === active;
          return (
            <li key={s.id} className="border-b border-gold/30">
              <a
                href={`#${s.id}`}
                aria-current={current ? "location" : undefined}
                className="group flex h-[40px] items-start gap-[25px]"
              >
                <span
                  className={`mt-[10px] w-[15px] font-mono text-[12px] leading-none transition-colors ${
                    current ? "text-ink" : "text-gold"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`font-serif text-[24px] italic leading-[31px] transition-[color,transform] duration-300 group-hover:translate-x-1 ${
                    current ? "translate-x-1 text-gold" : "text-ink"
                  }`}
                >
                  {s.label}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
