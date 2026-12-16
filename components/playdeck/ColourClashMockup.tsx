/**
 * Static Colour Clash screen used as artwork (featured card 278:11677, shelf thumbnail 284:12318).
 * Decorative: the real game lives at /playdeck/colour-clash.
 */

const tiles = [
  { label: "BLUE", bg: "bg-[#2b6fd6]" },
  { label: "RED", bg: "bg-[#e8252b]" },
  { label: "GREEN", bg: "bg-[#3ba236]" },
  { label: "YELLOW", bg: "bg-[#e7c331]" },
];

const sizes = {
  // Desktop 470×312 frame; below lg it shrinks to the 306px mobile frame (345:39788).
  featured: {
    box: "rounded-[3px] lg:rounded-[4px] border border-[#b8791a]/60 px-[17px] pt-[14px] pb-[11px] lg:px-[26px] lg:pt-[22px] lg:pb-[16px]",
    meta: "text-[9px] tracking-[0.85px] lg:text-[13px] lg:tracking-[1.3px]",
    prompt: "mt-[15px] text-[19.5px] lg:mt-[25px] lg:text-[30px]",
    grid: "mt-[10px] gap-[6px] lg:mt-[17px] lg:gap-[10px]",
    tile: "h-[48px] text-[14px] lg:h-[74px] lg:text-[22px]",
    bar: "mt-[9px] h-[4px] rounded-[2px] lg:mt-[14px] lg:h-[6px] lg:rounded-[3px]",
  },
  // Shelf thumbnail 320×190.
  card: {
    box: "aspect-[320/190] border border-[#b8791a]/30 px-[18px] pt-[12px]",
    meta: "text-[11px]",
    prompt: "mt-[8px] text-[22px]",
    grid: "mt-[12px] gap-x-[12px] gap-y-[8px]",
    tile: "h-[40px] text-[13px]",
    bar: "mt-[12px] h-[4px]",
  },
} as const;

export default function ColourClashMockup({
  variant,
  className = "",
}: {
  variant: keyof typeof sizes;
  className?: string;
}) {
  const s = sizes[variant];
  return (
    <div aria-hidden className={`overflow-hidden bg-[#17324a] ${s.box} ${className}`}>
      <div className={`flex justify-between font-mono leading-none text-[#f2b84b] ${s.meta}`}>
        <span>SCORE 120</span>
        <span>STREAK 4</span>
      </div>
      <p className={`whitespace-nowrap font-serif italic leading-[1.3] text-[#f8fcfe] ${s.prompt}`}>
        Find background: RED
      </p>
      <div className={`grid grid-cols-2 ${s.grid}`}>
        {tiles.map((t) => (
          <span key={t.label} className={`flex items-center justify-center font-mono text-white ${t.bg} ${s.tile}`}>
            {t.label}
          </span>
        ))}
      </div>
      <div className={`relative w-full overflow-hidden bg-white/15 ${s.bar}`}>
        <span className="absolute inset-y-0 left-0 w-[60%] rounded-[inherit] bg-[#f2b84b]" />
      </div>
    </div>
  );
}
