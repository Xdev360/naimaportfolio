/** A calm, original cartoon sun: a ring of curling flames around a sleepy face. */
export default function Sun({ className = "", spin = false }: { className?: string; spin?: boolean }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <g className={spin ? "fx-spin-slow" : undefined} style={{ transformOrigin: "100px 100px" }}>
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 30} 100 100)`}
            d="M82 42 C82 26 92 18 104 6 C102 18 116 24 118 42 Z"
            fill={i % 2 ? "#f0592a" : "#f98a2b"}
            stroke="#b33a14"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        ))}
      </g>
      <circle cx="100" cy="100" r="62" fill="#ffd65a" stroke="#b33a14" strokeWidth="3" />
      <path d="M58 82 A46 46 0 0 1 92 55" fill="none" stroke="#fff3b8" strokeWidth="7" strokeLinecap="round" />
      <g fill="none" stroke="#7a2d10" strokeWidth="4.5" strokeLinecap="round">
        <path d="M68 95 q9 9 18 0" />
        <path d="M114 95 q9 9 18 0" />
        <path d="M82 120 q18 16 36 0" />
      </g>
      <circle cx="66" cy="113" r="8" fill="#f98a2b" opacity="0.55" />
      <circle cx="134" cy="113" r="8" fill="#f98a2b" opacity="0.55" />
    </svg>
  );
}
