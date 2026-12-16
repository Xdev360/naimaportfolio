/** Closed lid for the treasure chest, drawn in the chest artwork's own 944.4 × 828 space and palette. */
export default function ChestLid({ className = "" }: { className?: string }) {
  const outline = "#260E02";
  const lid = "M6 494 L6 360 C6 292 50 252 130 248 L860 248 C915 252 944 292 944 340 L944 494 Z";
  return (
    <svg viewBox="0 0 944.4 828" width="944.4" height="828" className={className} aria-hidden>
      <defs>
        <clipPath id="chest-lid-clip">
          <path d={lid} />
        </clipPath>
        <linearGradient id="chest-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FEF09D" />
          <stop offset="0.35" stopColor="#F7C641" />
          <stop offset="1" stopColor="#C88316" />
        </linearGradient>
        <linearGradient id="chest-gold-v" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FCD653" />
          <stop offset="0.5" stopColor="#F2B634" />
          <stop offset="1" stopColor="#C88316" />
        </linearGradient>
      </defs>

      {/* Wood planks */}
      <g clipPath="url(#chest-lid-clip)">
        <rect x="0" y="240" width="944.4" height="62" fill="#A0592A" />
        <rect x="0" y="302" width="944.4" height="50" fill="#914C1C" />
        <rect x="0" y="352" width="944.4" height="50" fill="#793D15" />
        <rect x="0" y="402" width="944.4" height="50" fill="#86441A" />
        {[302, 352, 402].map((y) => (
          <line key={y} x1="0" x2="944.4" y1={y} y2={y} stroke="#3D1C07" strokeWidth="4" />
        ))}
        <path d="M60 262 C200 252 700 250 900 262" stroke="#C47A3E" strokeWidth="7" strokeLinecap="round" opacity="0.55" fill="none" />
        {[
          "M150 322 h90", "M300 330 h60", "M640 318 h110", "M200 376 h70", "M380 370 h120",
          "M700 380 h80", "M130 428 h110", "M610 426 h70", "M760 432 h60", "M330 280 h80", "M700 276 h90",
        ].map((d) => (
          <path key={d} d={d} stroke="#5F2D0D" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        ))}
      </g>

      {/* Bottom gold rim */}
      <rect x="0" y="446" width="944.4" height="50" fill="url(#chest-gold)" stroke={outline} strokeWidth="4" />
      <line x1="4" x2="940" y1="452" y2="452" stroke="#FEF09D" strokeWidth="4" opacity="0.8" />

      {/* Corner bands */}
      <path
        d="M6 446 L6 360 C6 300 40 262 100 252 L114 300 C84 310 76 332 76 362 L76 446 Z"
        fill="url(#chest-gold-v)"
        stroke={outline}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M944 446 L944 336 C944 298 922 264 880 252 L866 300 C880 312 884 334 884 362 L884 446 Z"
        fill="url(#chest-gold-v)"
        stroke={outline}
        strokeWidth="4"
        strokeLinejoin="round"
      />

      {/* Centre strap, on the same line as the keyhole plate on the chest body (x ≈ 471) */}
      <path d="M431 446 L431 249 L511 249 L511 446 Z" fill="url(#chest-gold-v)" stroke={outline} strokeWidth="4" />
      <rect x="436" y="254" width="6" height="188" fill="#FEF09D" opacity="0.7" />

      {/* Rivets */}
      {[
        [40, 340], [40, 414], [914, 344], [914, 414], [471, 290], [471, 372],
        [150, 471], [330, 471], [740, 471], [860, 471],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="11" fill="#FCD653" stroke={outline} strokeWidth="3" />
          <circle cx={cx - 3} cy={cy - 3} r="3.5" fill="#FEF09D" />
        </g>
      ))}

      {/* Hasp, closed over the top of the lock plate; the keyhole stays visible below it */}
      <path
        d="M439 440 L503 440 L503 504 Q471 528 439 504 Z"
        fill="url(#chest-gold)"
        stroke={outline}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <rect x="462" y="474" width="18" height="30" rx="6" fill={outline} />
      <circle cx="471" cy="458" r="8" fill="#FCD653" stroke={outline} strokeWidth="3" />

      {/* Outline */}
      <path d={lid} fill="none" stroke={outline} strokeWidth="5" strokeLinejoin="round" />
    </svg>
  );
}
