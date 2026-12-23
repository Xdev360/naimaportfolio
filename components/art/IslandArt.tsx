import type { Island } from "@/data/home";

/** One original little island per case study (160 × 120). */
export default function IslandArt({ art, className = "" }: { art: Island["art"]; className?: string }) {
  const o = "#3a2412";
  return (
    <svg viewBox="0 0 160 120" className={className} aria-hidden>
      <ellipse cx="80" cy="103" rx="74" ry="13" fill="#ffffff" opacity="0.35" />
      <path d="M14 98 Q30 78 62 80 Q100 70 124 82 Q146 86 148 99 Q120 110 80 109 Q36 110 14 98 Z" fill="#f0d99c" stroke={o} strokeWidth="2.5" />
      <path d="M32 90 Q44 66 74 68 Q108 60 126 88 Q104 98 78 96 Q50 98 32 90 Z" fill="#6fae5c" stroke={o} strokeWidth="2.5" />
      <g stroke={o} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        {art === "bell" && (
          <>
            {/* Harbour hotel with a front-desk bell on the roof */}
            <path d="M52 84 V42 H108 V84 Z" fill="#fbf3dc" />
            <path d="M46 42 H114 L106 32 H54 Z" fill="#c4452f" />
            <path d="M68 32 Q68 14 80 14 Q92 14 92 32 Z" fill="#f2b84b" />
            <path d="M80 14 V8 M64 32 H96" fill="none" />
            <path d="M60 50 H68 V58 H60 Z M76 50 H84 V58 H76 Z M92 50 H100 V58 H92 Z M60 66 H68 V74 H60 Z M92 66 H100 V74 H92 Z" fill="#8ccbe6" />
            <path d="M74 84 V68 H86 V84" fill="#8a5a2c" />
          </>
        )}
        {art === "bulb" && (
          <>
            {/* A tree that grows ideas */}
            <path d="M75 86 Q79 66 76 54 H86 Q83 68 88 86 Z" fill="#8a5a2c" />
            <circle cx="80" cy="36" r="26" fill="#ffd65a" />
            <path d="M70 60 H90 M72 54 H88" fill="none" />
            <path d="M72 38 q4 8 8 0 q4 8 8 0 M80 42 V54" fill="none" />
            <path d="M44 34 H36 M124 34 H116 M53 12 L47 6 M107 12 L113 6" fill="none" />
          </>
        )}
        {art === "flag" && (
          <>
            {/* A twin peak with a banner */}
            <path d="M38 86 L66 38 L82 62 L96 46 L122 86 Z" fill="#7d8aa3" />
            <path d="M66 38 L56 55 L64 51 L70 57 L75 51 Z M96 46 L88 55 L95 54 L100 58 L104 57 Z" fill="#ffffff" />
            <path d="M66 38 V8" fill="none" />
            <path d="M66 9 L94 15 L66 25 Z" fill="#1f3c6b" />
          </>
        )}
        {art === "tent" && (
          <>
            {/* A festival tent with bunting */}
            <path d="M44 84 L80 28 L116 84 Z" fill="#fbf3dc" />
            <path d="M62 84 L80 28 L71 84 Z M89 84 L80 28 L98 84 Z" fill="#c4452f" />
            <path d="M80 28 V14 L92 19 L80 23" fill="#f2b84b" />
            <path d="M74 84 Q80 64 86 84" fill="#3a2412" />
            <path d="M24 60 Q50 54 80 28 Q110 54 138 58" fill="none" strokeDasharray="1 7" strokeWidth="5" />
          </>
        )}
        {art === "house" && (
          <>
            <path d="M54 84 V54 H106 V84 Z" fill="#fbf3dc" />
            <path d="M46 56 L80 28 L114 56 Z" fill="#2fa58a" />
            <path d="M96 40 V26 H104 V47" fill="#c4452f" />
            <path d="M74 84 V66 H86 V84" fill="#8a5a2c" />
            <path d="M60 62 H69 V71 H60 Z M91 62 H100 V71 H91 Z" fill="#ffd65a" />
          </>
        )}
        {art === "mylo" && (
          <>
            {/* Mylo with headphones, beside a little chest */}
            <path d="M52 84 Q46 48 60 34 Q72 22 88 12 Q86 24 95 34 Q110 50 104 84 Q100 90 95 84 Q90 78 85 84 Q79 91 73 84 Q67 78 62 85 Q56 91 52 84 Z" fill="#ffffff" />
            <path d="M50 58 Q48 20 78 20 Q108 20 106 58" fill="none" strokeWidth="5" stroke="#2c3563" />
            <rect x="44" y="52" width="10" height="18" rx="4" fill="#ef6aa0" />
            <rect x="102" y="52" width="10" height="18" rx="4" fill="#ef6aa0" />
            <path d="M65 54 q4 -4 8 0 M83 54 q4 -4 8 0 M73 62 q5 6 10 0" fill="none" />
            <path d="M114 88 V76 Q114 68 124 68 Q134 68 134 76 V88 Z" fill="#f2b84b" />
            <path d="M114 77 H134" fill="none" />
          </>
        )}
      </g>
    </svg>
  );
}
