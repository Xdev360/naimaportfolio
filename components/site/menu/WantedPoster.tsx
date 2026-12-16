/* eslint-disable @next/next/no-img-element */
import { Bebas_Neue, DM_Mono } from "next/font/google";
import { menuCopy } from "./menuData";

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", display: "swap" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: "400", display: "swap" });

/**
 * Figma "Wanted poster / Naima" · 161:1768, as placed in the menu (161:2468, 95% scale, −3°).
 * Poster art + photo are images; the name and tagline are live text over the covered bounty line.
 * Shadow is a box-shadow, not filter: drop-shadow — Chrome drops the text under a filter inside the
 * menu's clip-path-animated parchment.
 */
export default function WantedPoster({ className = "" }: { className?: string }) {
  return (
    <div className={`-rotate-3 ${className}`}>
      <div className="relative h-[373.35px] w-[247px] overflow-clip rounded-[3.8px] shadow-[0px_22.8px_22.8px_#000d264d]">
        <img
          src="/figma/menu/poster.jpg"
          alt=""
          width={474}
          height={716}
          className="pointer-events-none absolute inset-0 size-full max-w-none object-cover"
        />
        <div className="absolute left-0 top-[291.65px] h-[81.7px] w-[247px] bg-[#ddd0b9]" />
        <p
          className={`${bebas.className} absolute left-0 top-[300.2px] w-[247px] text-center text-[43.7px] leading-[43.7px] tracking-[0.437px] text-[#3a281a]`}
        >
          {menuCopy.poster.name}
        </p>
        <p
          className={`${dmMono.className} absolute left-0 top-[349.6px] w-[247px] whitespace-pre-wrap text-center text-[8.55px] tracking-[0.684px] text-[#3a281a]`}
        >
          {menuCopy.poster.tagline}
        </p>
        <div className="absolute left-[9.57px] top-[72.01px] flex h-[170.861px] w-[221.853px] items-center justify-center">
          <img
            src="/figma/menu/naimat-photo.jpg"
            alt={menuCopy.poster.photoAlt}
            width={450}
            height={600}
            className="pointer-events-none h-[170.475px] w-[221.555px] max-w-none rotate-[0.1deg] object-fill object-bottom"
          />
        </div>
      </div>
    </div>
  );
}
