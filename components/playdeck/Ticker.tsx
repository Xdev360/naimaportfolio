import { tickerWords } from "@/data/playdeck";

/**
 * "★ HIGH SCORE ★ YOURS TO BEAT …" band (Figma 293:12789).
 * Infinite marquee: the track holds the phrase twice over and slides by half its width,
 * so the loop is seamless. Hover pauses it; reduced motion leaves it still.
 */
export default function Ticker({ className = "" }: { className?: string }) {
  const phrase = tickerWords.map((w) => `★ ${w} `).join("");
  // Enough copies to overfill a 2560px screen in each half of the track.
  const half = Array.from({ length: 5 }, () => phrase).join("");

  return (
    <div className={`overflow-hidden bg-gold/[0.12] ${className}`}>
      <div
        aria-hidden
        className="flex w-max animate-marquee py-[8px] hover:[animation-play-state:paused] motion-reduce:animate-none"
      >
        {[0, 1].map((i) => (
          <span
            key={i}
            className="shrink-0 whitespace-pre pl-[20px] font-mono text-[12px] leading-[14px] tracking-[3px] text-gold"
          >
            {half}
          </span>
        ))}
      </div>
    </div>
  );
}
