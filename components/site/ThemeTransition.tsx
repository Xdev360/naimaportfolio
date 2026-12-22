"use client";

import JollyRoger from "@/components/art/JollyRoger";
import Sun from "@/components/art/Sun";
import { TRANSITION_MS, useTheme } from "./ThemeProvider";
import "./themeTransition.css";

/** Fixed star positions (vw, vh, size), so nothing is random between renders. */
const STARS = Array.from({ length: 46 }, (_, i) => ({
  left: (i * 37.7 + 5) % 100,
  top: (i * 23.3 + 3) % 58,
  size: 1.5 + ((i * 7) % 5) * 0.6,
}));

/**
 * The theme switch: about two seconds of sunset (to dark) or sunrise (to light).
 * It is one fixed layer that ignores the pointer, so the page stays usable and nothing shifts; only opacity
 * and transform are animated. The theme class flips underneath while the sky is opaque (ThemeProvider).
 */
export default function ThemeTransition() {
  const { transition } = useTheme();
  const status = !transition ? "" : transition.to === "dark" ? "Night falls. Dark theme on." : "The sun is up. Light theme on.";

  return (
    <>
      <p role="status" className="sr-only">
        {status}
      </p>
      {transition && (
        <div aria-hidden data-to={transition.to} className="tc-root" style={{ "--tc": `${TRANSITION_MS}ms` } as React.CSSProperties}>
          <div className="tc-layer tc-day" />
          <div className="tc-layer tc-dusk" />
          <div className="tc-layer tc-night">
            {STARS.map((s, i) => (
              <i key={i} className="tc-star" style={{ left: `${s.left}vw`, top: `${s.top}vh`, width: s.size, height: s.size }} />
            ))}
          </div>
          <div className="tc-moon" />
          <div className="tc-sun">
            <Sun className="block size-full" />
          </div>

          <div className="tc-sea tc-sea-day" />
          <div className="tc-sea tc-sea-night" />

          {/* An original little ship: patched sail, crochet-hook-and-cube skull, three lanterns */}
          <div className="tc-ship">
            <svg viewBox="0 0 300 260" className="block size-full overflow-visible">
              <defs>
                <radialGradient id="tc-glow">
                  <stop offset="0" stopColor="#ffe08a" stopOpacity="0.95" />
                  <stop offset="0.45" stopColor="#ffcf5c" stopOpacity="0.4" />
                  <stop offset="1" stopColor="#ffcf5c" stopOpacity="0" />
                </radialGradient>
              </defs>
              <g stroke="#2a1a0e" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
                <path d="M150 176 V20 M92 176 V72 M218 176 V84" fill="none" strokeWidth="7" />
                <path d="M96 44 Q150 30 206 44 Q222 92 204 136 Q150 122 98 136 Q82 92 96 44 Z" fill="#fbf3dc" />
                <path d="M62 80 Q90 74 92 78 L92 142 Q76 146 58 142 Q52 110 62 80 Z M222 88 Q246 92 250 98 Q256 120 246 144 L222 144 Z" fill="#c4452f" />
                <path d="M150 20 L182 28 L150 37 Z" fill="#c4452f" />
                <path d="M26 172 Q60 186 150 186 Q240 186 282 158 Q276 226 232 240 L78 240 Q40 226 26 172 Z" fill="#8a5a2c" />
                <path d="M34 196 Q150 214 274 186 M44 214 Q150 230 262 208" fill="none" strokeWidth="3" />
                <path d="M196 142 H262 V176 Q230 184 196 184 Z" fill="#a8743f" />
                <path d="M208 152 H222 V164 H208 Z M234 151 H248 V163 H234 Z" fill="#ffd65a" />
              </g>
              <foreignObject x="118" y="54" width="66" height="66">
                <JollyRoger className="block size-full" />
              </foreignObject>
              {[
                [38, 160],
                [150, 160],
                [272, 146],
              ].map(([x, y]) => (
                <g key={x}>
                  <path d={`M${x} ${y} V${y + 26}`} stroke="#2a1a0e" strokeWidth="4" strokeLinecap="round" />
                  <circle cx={x} cy={y} r="38" fill="url(#tc-glow)" className="tc-lantern" />
                  <rect x={x - 6} y={y - 8} width="12" height="16" rx="3" fill="#3a2412" />
                  <rect x={x - 3.5} y={y - 5} width="7" height="10" rx="1.5" fill="#ffe9a8" className="tc-lantern" />
                </g>
              ))}
            </svg>
          </div>
          <div className="tc-wave" />

          <svg viewBox="0 0 100 100" className="tc-pose">
            <circle cx="50" cy="50" r="46" fill="#8a5a2c" stroke="#2a1a0e" strokeWidth="3" />
            <circle cx="50" cy="50" r="37" fill="#dff1f8" stroke="#2a1a0e" strokeWidth="2.5" />
            <g className="tc-needle">
              <path d="M50 19 L57 50 H43 Z" fill="#c4452f" stroke="#2a1a0e" strokeWidth="2" strokeLinejoin="round" />
              <path d="M50 81 L57 50 H43 Z" fill="#fbf3dc" stroke="#2a1a0e" strokeWidth="2" strokeLinejoin="round" />
            </g>
            <circle cx="50" cy="50" r="4.5" fill="#f2b84b" stroke="#2a1a0e" strokeWidth="2" />
          </svg>
        </div>
      )}
    </>
  );
}
