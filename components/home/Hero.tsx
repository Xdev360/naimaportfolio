/* eslint-disable @next/next/no-img-element */
import Sym from "@/components/ui/Sym";
import Link from "next/link";
import { buttonClass } from "@/components/ui";
import Sun from "@/components/art/Sun";
import { wanted } from "@/data/home";
import AbujaClock from "./AbujaClock";
import HeroPoster from "./HeroPoster";

const A = "/figma/home";

/* Clouds sit at the hero's top edge (Figma 154:1272 "Clouds"). */
const clouds = [
  { n: 0, left: -147, w: 651.5, h: 852 },
  { n: 1, left: 0, w: 787, h: 856 },
  { n: 2, left: 0, w: 1230, h: 864.2 },
  { n: 3, left: 0, w: 1492.5, h: 865.2 },
  { n: 4, left: 0, w: 1779, h: 842.8 },
  { n: 5, left: 0, w: 394, h: 215.8 },
  { n: 6, left: 0, w: 1553, h: 527.4 },
  { n: 7, left: -57, w: 294.5, h: 473.2 },
];

const flares = [
  { n: 1, size: 33.5282, left: 594.29, top: 153.93 },
  { n: 2, size: 15.5667, left: 520.29, top: 211.95 },
  { n: 3, size: 50.2923, left: 419.94, top: 243.62 },
  { n: 4, size: 23.9487, left: 340.91, top: 311.27 },
];

/** Sun FX (Figma "Sun FX", 862.15 × 467): glow, rays, halo rings and lens flares. */
function SunFx({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`absolute h-[467px] w-[862.15px] ${className}`} style={style}>
      <img loading="lazy" src={`${A}/sun-glow.svg`} alt="" className="fx-glow absolute left-[341.27px] top-[-260.44px] block size-[742.41px] max-w-none" />
      <div className="absolute inset-0 mix-blend-screen">
        <div className="fx-glow absolute inset-[-122.21%_-62.07%_-69.69%_0] [animation-delay:-1.7s]">
          <img loading="lazy" src={`${A}/sun-rays.svg`} alt="" className="block size-full max-w-none" />
        </div>
      </div>
      <img loading="lazy" src={`${A}/halo-ring-1.svg`} alt="" className="fx-pulse absolute left-[583.75px] top-[-17.96px] block size-[257.449px] max-w-none" />
      <img loading="lazy" src={`${A}/halo-ring-2.png`} alt="" className="fx-pulse absolute [animation-delay:-1.3s] left-[541.84px] top-[-59.87px] block size-[341.269px] max-w-none" />
      <img loading="lazy" src={`${A}/halo-ring-3.png`} alt="" className="fx-pulse absolute [animation-delay:-2.6s] left-[490.95px] top-[-110.76px] block size-[443.051px] max-w-none" />
      {flares.map((f) => (
        <img loading="lazy"
          key={f.n}
          src={`${A}/lens-flare-${f.n}.svg`}
          alt=""
          className="home-twinkle absolute block max-w-none"
          style={{ left: f.left, top: f.top, width: f.size, height: f.size, animationDelay: `${f.n * -0.6}s` }}
        />
      ))}
    </div>
  );
}

function SkySun({ size, className = "", style }: { size: number; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`absolute ${className}`} style={{ width: size, height: size, ...style }}>
      <div className="fx-sun-god absolute inset-[-24%]">
        <Sun className="block size-full" />
      </div>
    </div>
  );
}

/** Moon + lilac halo, centred on (cx, cy). Desktop moon is 380 (halo 820). */
function Moon({ scale, style, className = "" }: { scale: number; style?: React.CSSProperties; className?: string }) {
  return (
    <div className={`fx-moon absolute ${className}`} style={style}>
      <img loading="lazy"
        src={`${A}/moon-halo.svg`}
        alt=""
        className="fx-pulse absolute block max-w-none"
        style={{ width: 820 * scale, height: 820 * scale, left: -410 * scale, top: -410 * scale }}
      />
      <img loading="lazy"
        src={`${A}/moon.svg`}
        alt=""
        className="absolute block max-w-none"
        style={{ width: 380 * scale, height: 380 * scale, left: -190 * scale, top: -190 * scale }}
      />
    </div>
  );
}

export default function Hero() {
  return (
    <section
      id="home-hero"
      tabIndex={-1}
      aria-labelledby="home-hero-title"
      className="relative overflow-x-clip outline-none lg:min-h-[780px]"
    >
      {/* ---------- Art (decorative) ---------- */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* Skypiea sky */}
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgb(88,182,238) 0%, rgb(166,219,248) 38%, rgb(228,244,255) 76%, rgb(253,254,255) 100%)",
          }}
        />

        {/* Below 1280: sun + moon above the copy, as the 390 frame (341:29128, 341:29168) */}
        <div className="absolute inset-x-0 top-0 overflow-hidden xl:hidden" style={{ height: 720 }}>
          <div className="dark:hidden">
            <SunFx
              className="origin-top-left"
              style={{ left: "calc(50% - 89px)", top: -17.77, transform: "scale(0.4615)" }}
            />
            <SkySun size={116.3} style={{ left: "calc(50% + 51.8px)", top: 31.85 }} />
          </div>
          <div className="hidden dark:block">
            <Moon scale={0.42} style={{ left: "calc(50% + 105px)", top: 120 }} />
            <img loading="lazy" src={`${A}/ghost-1.svg`} alt="" className="fx-ghost absolute left-[6%] top-[150px] block h-[59.8px] w-[46px] max-w-none opacity-90" />
            <img loading="lazy" src={`${A}/ghost-3.svg`} alt="" className="fx-ghost-slow absolute left-[14%] top-[610px] block h-[52px] w-[40px] max-w-none opacity-90" />
          </div>
        </div>

        {/* 1440 × 780 stage, centred; scaled to the mobile frame's 0.923 below lg */}
        <div className="absolute left-1/2 top-0 h-[780px] w-[1440px] origin-top -translate-x-1/2 scale-[0.923] lg:scale-100">
          <div className="hidden dark:hidden xl:block">
            <SunFx style={{ left: 508, top: 45 }} />
            <SkySun size={210} style={{ left: 1117, top: 63 }} />
          </div>
          <div className="hidden xl:dark:block">
            <Moon scale={1} style={{ left: 1240, top: 130 }} />
            <img loading="lazy" src={`${A}/ghost-1.svg`} alt="" className="fx-ghost absolute left-[280px] top-[130px] block h-[59.8px] w-[46px] max-w-none" />
            <img loading="lazy" src={`${A}/ghost-2.svg`} alt="" className="fx-ghost-slow absolute left-[40px] top-[200px] block h-[67.6px] w-[52px] max-w-none" />
            <img loading="lazy" src={`${A}/ghost-3.svg`} alt="" className="fx-ghost absolute left-[1230px] top-[636px] block h-[52px] w-[40px] max-w-none [animation-delay:-3s]" />
          </div>
          <div className="dark:hidden">
            {clouds.map((c) => (
              <img loading="lazy"
                key={c.n}
                src={`${A}/cloud-${c.n}.svg`}
                alt=""
                className="fx-cloud absolute top-0 block max-w-none"
                style={
                  {
                    left: c.left,
                    width: c.w,
                    height: c.h,
                    "--drift": `${(c.n % 2 ? -1 : 1) * (18 + c.n * 7)}px`,
                    "--dur": `${14 + c.n * 3}s`,
                    animationDelay: `${c.n * -2.3}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Wanted poster + the way in ---------- */}
      <div className="relative z-10 mx-auto flex max-w-[1080px] flex-col items-center gap-[34px] px-5 pb-[56px] pt-[40px] lg:min-h-[780px] lg:flex-row lg:justify-center lg:gap-[84px] lg:px-10 lg:pb-[64px] lg:pt-[36px]">
        <HeroPoster />

        <div className="flex max-w-[520px] flex-col items-center gap-[20px] text-center lg:items-start lg:gap-[28px] lg:pt-[150px] lg:text-left">
          <p className="flex items-center gap-[9.8px] font-mono text-[11px] uppercase leading-[1.45] tracking-[2px] text-[#1f3a52] dark:text-muted lg:text-[14px]">
            {/* Green "available" dot, nudged up to the capitals' centre (mono caps sit high in the line) */}
            <span aria-hidden className="relative block size-[9px] shrink-0 -translate-y-[0.16em] rounded-full bg-[#3CCB7F] lg:size-[11px]">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#3CCB7F] opacity-60" />
            </span>
            <span>
              Sailing for new crews · Abuja · <AbujaClock />
            </span>
          </p>
          <p className="text-balance font-serif text-[25px] italic leading-[1.3] text-ink md:text-[30px] lg:text-[36px]">{wanted.subline}</p>
          <div className="flex flex-wrap justify-center gap-[12px] lg:justify-start lg:gap-[16px]">
            <a href="#contact" className={buttonClass("primary", "lg:px-[34px] lg:py-[17px] lg:text-[18px]")}>
              Hire me
            </a>
            <Link href="/playdeck/colour-clash" className={buttonClass("ghost", "lg:border-[1.84px] lg:px-[34px] lg:py-[17px] lg:text-[18px]")}>
              <Sym>Play the game ▸</Sym>
              <span className="sr-only"> Colour Clash</span>
            </Link>
          </div>
          <a href="#champion" className="font-mono text-[13px] text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink md:text-[14px]">
            <Sym>Check the champion ♛</Sym>
          </a>
        </div>
      </div>
    </section>
  );
}
