/* eslint-disable @next/next/no-img-element */
import Image from "next/image";

/**
 * Full-bleed scenery behind the game.
 * Skypiea: floating islands image + 12% white veil (Figma 160:1765).
 * Thriller Bark: forest image over the top 780/900 of the frame, moon, three ghosts (166:7690, 155:1622–1637).
 */
export default function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Skypiea (light) */}
      <div className="absolute inset-0 dark:hidden">
        <Image
          src="/figma/colour-clash/bg-skypiea.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-white/[0.12]" />
      </div>

      {/* Thriller Bark (dark) */}
      <div className="absolute inset-0 hidden dark:block">
        <div className="absolute inset-x-0 top-0 h-[86.67%] overflow-hidden [mask-image:linear-gradient(to_bottom,black_80%,transparent)]">
          {/* Figma crops the image to 134.81% × 140%, offset -18.17% / -29.42%; cover keeps the ratio on narrow screens. */}
          <div className="absolute inset-[-29.42%_-16.64%_-10.58%_-18.17%]">
            <Image src="/figma/colour-clash/bg-thriller-bark.jpg" alt="" fill sizes="135vw" className="object-cover" />
          </div>
        </div>
        <img
          src="/figma/colour-clash/moon.svg"
          alt=""
          className="absolute right-[-48px] top-[56px] size-[120px] max-w-none md:right-[40px] md:top-[-50px] md:size-[300px]"
        />
        <img
          src="/figma/colour-clash/ghost-1.svg"
          alt=""
          className="absolute left-[6.25%] top-[22.2%] h-[51px] w-[39px] max-w-none animate-bob-slow md:h-[72.8px] md:w-[56px]"
        />
        <img
          src="/figma/colour-clash/ghost-2.svg"
          alt=""
          className="absolute left-[86.8%] top-[57.8%] h-[42px] w-[32px] max-w-none animate-bob md:h-[59.8px] md:w-[46px]"
        />
        <img
          src="/figma/colour-clash/ghost-3.svg"
          alt=""
          className="absolute left-[13.9%] top-[71.1%] h-[36px] w-[28px] max-w-none animate-bob-slow md:h-[52px] md:w-[40px]"
        />
      </div>
    </div>
  );
}
