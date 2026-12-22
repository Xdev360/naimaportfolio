/* eslint-disable @next/next/no-img-element */
import { menuCopy } from "./menuData";
import "@/components/home/poster.css";

/**
 * The menu's wanted poster, on the same original paper as the hero's.
 * Shadow is on the wrapper, not the text: Chrome drops text under a filter inside the menu's
 * clip-path-animated parchment.
 */
export default function WantedPoster({ className = "" }: { className?: string }) {
  return (
    <div className={`relative w-[247px] -rotate-3 ${className}`}>
      <div aria-hidden className="absolute inset-[4px] shadow-[0px_18px_24px_#000d2666]" />
      <div className="wp-paper flex h-[373px] flex-col items-center px-[16px] pb-[14px] pt-[18px] text-center">
        <p className="wp-wanted text-[44px]">WANTED</p>
        <img
          src="/figma/menu/naimat-photo.jpg"
          alt={menuCopy.poster.photoAlt}
          width={450}
          height={600}
          className="mt-[10px] h-[208px] w-full border-[2.5px] border-[#3a2412] object-cover object-[50%_55%] sepia-[0.35]"
        />
        <p className="wp-wanted mt-[14px] text-[40px]">{menuCopy.poster.name}</p>
        <p className="mt-[8px] whitespace-pre-wrap font-mono text-[10px] leading-[1.3] tracking-[0.6px]">{menuCopy.poster.tagline}</p>
      </div>
    </div>
  );
}
