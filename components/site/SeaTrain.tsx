"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { playSfx } from "@/lib/sfx";
import "./seaTrain.css";

const TARGET = "/treasure";
/** The page changes while the spray covers the screen. */
const GO_MS = 620;
const TOTAL_MS = 1350;

/** A little sea train crosses the screen when you head for the full portfolio (/treasure). */
export default function SeaTrain() {
  const router = useRouter();
  const pathname = usePathname();
  const [running, setRunning] = useState(false);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    // Capture on window, so this runs before next/link; it backs off once the click is prevented.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.origin !== window.location.origin || a.pathname !== TARGET || a.hash) return;
      if (pathname === TARGET || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      router.prefetch(TARGET);
      setRunning(true);
      playSfx("train", { volume: 0.6 });
      timers.current = [
        window.setTimeout(() => router.push(TARGET), GO_MS),
        window.setTimeout(() => {
          setRunning(false);
          busy.current = false;
        }, TOTAL_MS),
      ];
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [pathname, router]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (!running) return null;
  return (
    <div aria-hidden className="st-root" style={{ "--st": `${TOTAL_MS}ms` } as React.CSSProperties}>
      <div className="st-sea" />
      <div className="st-train">
        <svg viewBox="0 0 900 250" className="block h-full w-auto">
          <g stroke="#17162f" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
            {/* Carriages */}
            {[20, 270].map((x) => (
              <g key={x}>
                <path d={`M${x} 88 H${x + 226} V188 H${x} Z`} fill="#1f5575" />
                <path d={`M${x - 8} 88 Q${x + 113} 62 ${x + 234} 88 Z`} fill="#f2b84b" />
                <path d={`M${x} 156 H${x + 226}`} stroke="#f2b84b" />
                {[24, 90, 156].map((w) => (
                  <rect key={w} x={x + w} y="104" width="46" height="36" rx="6" fill="#ffe9a8" />
                ))}
                <path d={`M${x + 226} 172 H${x + 250}`} />
              </g>
            ))}
            {/* Engine, with a lighthouse lamp and paddle wheels */}
            <path d="M520 60 H622 V188 H520 Z" fill="#c4452f" />
            <path d="M508 60 Q570 34 634 60 Z" fill="#f2b84b" />
            <rect x="542" y="80" width="56" height="44" rx="6" fill="#ffe9a8" />
            <path d="M622 104 H800 Q838 108 838 146 Q838 188 800 188 H622 Z" fill="#c4452f" />
            <path d="M660 104 V188 M760 104 V188" stroke="#f2b84b" />
            <path d="M690 104 L684 50 H732 L726 104 Z M676 50 H740 V34 H676 Z" fill="#3b4a6b" />
            <path d="M838 188 L884 214 H800 Z" fill="#f2b84b" />
            <circle cx="832" cy="128" r="17" fill="#fff6d0" />
            {[70, 190, 320, 440].map((cx) => (
              <circle key={cx} cx={cx} cy="196" r="20" fill="#3b4a6b" />
            ))}
            {[576, 730].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="188" r="42" fill="#fbf3dc" />
                <g className="st-wheel">
                  <path d={`M${cx - 42} 188 H${cx + 42} M${cx} 146 V230 M${cx - 29} 159 L${cx + 29} 217 M${cx - 29} 217 L${cx + 29} 159`} />
                </g>
                <circle cx={cx} cy="188" r="9" fill="#f2b84b" />
              </g>
            ))}
          </g>
        </svg>
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className="st-puff" style={{ animationDelay: `${i * 150}ms` }} />
        ))}
      </div>
      <div className="st-foam" />
    </div>
  );
}
