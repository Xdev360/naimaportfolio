/**
 * An original transponder snail: rotary-dial shell, handset on top. The parent sets `data-ringing`
 * to make it shake (see snail.css).
 */
import "./snail.css";

export default function Snail({ className = "" }: { className?: string }) {
  const o = "#3a2412";
  return (
    <svg viewBox="0 0 220 190" className={`snail ${className}`} aria-hidden>
      <ellipse cx="108" cy="178" rx="92" ry="8" fill="#000" opacity="0.14" />
      <g className="snail-body" stroke={o} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        {/* Body */}
        <path d="M14 174 Q22 158 48 156 L138 156 Q150 150 152 128 Q150 98 168 94 Q194 90 200 114 Q204 140 192 158 Q184 174 160 174 Z" fill="#f4d9a4" />
        {/* Eye stalks */}
        <path d="M170 98 Q164 76 158 66 M188 97 Q192 76 196 64" fill="none" strokeWidth="7" />
        <path d="M170 98 Q164 76 158 66 M188 97 Q192 76 196 64" fill="none" stroke="#f4d9a4" strokeWidth="2.5" />
        <g className="snail-eyes">
          <circle cx="156" cy="58" r="13" fill="#fff" />
          <circle cx="197" cy="56" r="13" fill="#fff" />
          <circle cx="159" cy="59" r="4.5" fill={o} stroke="none" />
          <circle cx="199" cy="57" r="4.5" fill={o} stroke="none" />
        </g>
        {/* Mouth: closed when idle, open when ringing */}
        <path className="snail-mouth-idle" d="M178 132 q10 8 20 0" fill="none" />
        <ellipse className="snail-mouth-ring" cx="187" cy="134" rx="9" ry="8" fill="#8e2a1b" />
        <circle cx="168" cy="122" r="6" fill="#e8842c" opacity="0.4" stroke="none" />

        {/* Shell = rotary phone */}
        <circle cx="84" cy="108" r="58" fill="#c4452f" />
        <path d="M44 72 A54 54 0 0 1 96 58" fill="none" stroke="#f28a73" strokeWidth="6" />
        <circle cx="84" cy="110" r="38" fill="#fbf3dc" />
        <g className="snail-dial">
          {Array.from({ length: 9 }, (_, i) => {
            const a = ((i * 36 - 60) * Math.PI) / 180;
            return <circle key={i} cx={(84 + Math.cos(a) * 26).toFixed(2)} cy={(110 + Math.sin(a) * 26).toFixed(2)} r="5.6" fill="#c4452f" strokeWidth="2.5" />;
          })}
        </g>
        <circle cx="84" cy="110" r="11" fill="#f2b84b" strokeWidth="3" />
        {/* Handset */}
        <g className="snail-handset">
          <path d="M34 46 Q84 14 134 46 L128 58 Q118 62 112 52 Q84 38 56 52 Q50 62 40 58 Z" fill="#3b4a6b" />
          <path d="M52 40 Q84 24 114 38" fill="none" stroke="#8ea2cc" strokeWidth="4" />
        </g>
        <path d="M52 154 Q36 146 34 132 M114 156 Q132 150 138 134" fill="none" stroke="#8e2a1b" strokeWidth="3" />
      </g>
      {/* Ring marks */}
      <g className="snail-waves" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
        <path d="M14 48 L2 36 M26 26 L20 10 M150 24 L158 8" />
      </g>
    </svg>
  );
}
