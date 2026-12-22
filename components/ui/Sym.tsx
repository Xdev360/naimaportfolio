/**
 * Draws the little symbols (▸ → ♛ …) as inline icons. The site's fonts do not contain them, and making the
 * browser hunt for a system font that does cost about 200ms of frozen page on phones.
 * Usage: <Sym>{"Play it ▸"}</Sym>
 */
const LINE = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const SHAPES: Record<string, React.ReactNode> = {
  "▸": <path d="M4.5 3.5 L12.5 8 L4.5 12.5 Z" fill="currentColor" />,
  "→": <path d="M1.5 8 H14 M9.5 3.5 L14 8 L9.5 12.5" {...LINE} />,
  "↓": <path d="M8 2 V13.5 M3.8 9.3 L8 13.5 L12.2 9.3" {...LINE} />,
  "✕": <path d="M3.5 3.5 L12.5 12.5 M12.5 3.5 L3.5 12.5" {...LINE} />,
  "✓": <path d="M2.5 8.5 L6.5 12.5 L13.5 4" {...LINE} />,
  "⟷": <path d="M1 8 H15 M4.5 4.5 L1 8 L4.5 11.5 M11.5 4.5 L15 8 L11.5 11.5" {...LINE} />,
  "♛": <path d="M1.5 4.5 L4.8 8 L8 2.5 L11.2 8 L14.5 4.5 L13 13 H3 Z" fill="currentColor" />,
  "一": <path d="M2 8 H14" {...LINE} />,
  "二": <path d="M4 4.5 H12 M2 11.5 H14" {...LINE} />,
  "三": <path d="M3 3 H13 M4 8 H12 M2 13 H14" {...LINE} />,
};
const SPLIT = new RegExp(`([${Object.keys(SHAPES).join("")}])`);

export default function Sym({ children }: { children: string }) {
  return (
    <>
      {children.split(SPLIT).map((part, i) =>
        SHAPES[part] ? (
          <svg key={i} viewBox="0 0 16 16" className="inline-block size-[0.85em] shrink-0 align-[-0.06em]" aria-hidden>
            {SHAPES[part]}
          </svg>
        ) : (
          part
        ),
      )}
    </>
  );
}
