/**
 * Naimat's own Jolly Roger: a skull with a Rubik's cube for an eye, over two crossed crochet hooks.
 * Original artwork. The favicon (app/icon.svg) is the same drawing; keep them in step.
 */
const CUBE = ["#d94b3d", "#f2c230", "#3f9b5a", "#f7f3e6", "#3a78c9", "#e8842c", "#f2c230", "#d94b3d", "#3f9b5a"];

export default function JollyRoger({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {/* Crossed crochet hooks */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[false, true].map((flip) => (
          <g key={String(flip)} transform={flip ? "translate(64 0) scale(-1 1)" : undefined}>
            <path d="M8 57 L53 12 q5 -5 7 -1 q1 3 -3 4" stroke="#17162f" strokeWidth="7" />
            <path d="M8 57 L53 12 q5 -5 7 -1 q1 3 -3 4" stroke="#f2b84b" strokeWidth="3.4" />
          </g>
        ))}
      </g>
      {/* Skull */}
      <path
        d="M32 8 C18.5 8 11 17 11 28 C11 34.5 14.5 39 19 41.4 L19 47.5 Q19 52 23.5 52 L40.5 52 Q45 52 45 47.5 L45 41.4 C49.5 39 53 34.5 53 28 C53 17 45.5 8 32 8 Z"
        fill="#fbf3dc"
        stroke="#17162f"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M26.3 45.5 V52 M32 45.5 V52 M37.7 45.5 V52" stroke="#17162f" strokeWidth="2" strokeLinecap="round" />
      <path d="M32 35.2 L29.4 40 H34.6 Z" fill="#17162f" />
      <circle cx="22.5" cy="28.6" r="5.8" fill="#17162f" />
      {/* Cube eye */}
      <g transform="rotate(8 41 28.4)">
        <rect x="34.4" y="21.8" width="13.2" height="13.2" rx="1.6" fill="#17162f" />
        {CUBE.map((c, i) => (
          <rect key={i} x={35.5 + (i % 3) * 3.8} y={22.9 + Math.floor(i / 3) * 3.8} width="3.4" height="3.4" rx="0.5" fill={c} />
        ))}
      </g>
    </svg>
  );
}
