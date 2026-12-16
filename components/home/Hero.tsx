/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { buttonClass } from "@/components/ui";
import AbujaClock from "./AbujaClock";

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
      <img src={`${A}/sun-glow.svg`} alt="" className="fx-glow absolute left-[341.27px] top-[-260.44px] block size-[742.41px] max-w-none" />
      <div className="absolute inset-0 mix-blend-screen">
        <div className="fx-glow absolute inset-[-122.21%_-62.07%_-69.69%_0] [animation-delay:-1.7s]">
          <img src={`${A}/sun-rays.svg`} alt="" className="block size-full max-w-none" />
        </div>
      </div>
      <img src={`${A}/halo-ring-1.svg`} alt="" className="fx-pulse absolute left-[583.75px] top-[-17.96px] block size-[257.449px] max-w-none" />
      <img src={`${A}/halo-ring-2.png`} alt="" className="fx-pulse absolute [animation-delay:-1.3s] left-[541.84px] top-[-59.87px] block size-[341.269px] max-w-none" />
      <img src={`${A}/halo-ring-3.png`} alt="" className="fx-pulse absolute [animation-delay:-2.6s] left-[490.95px] top-[-110.76px] block size-[443.051px] max-w-none" />
      {flares.map((f) => (
        <img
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

function LuffySun({ size, className = "", style }: { size: number; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`absolute ${className}`} style={{ width: size, height: size, ...style }}>
      <div className="fx-sun-god absolute inset-[-30.95%]">
        <img src={`${A}/luffy-sun.svg`} alt="" className="block size-full max-w-none" />
      </div>
    </div>
  );
}

/** Moon + lilac halo, centred on (cx, cy). Desktop moon is 380 (halo 820). */
function Moon({ scale, style, className = "" }: { scale: number; style?: React.CSSProperties; className?: string }) {
  return (
    <div className={`fx-moon absolute ${className}`} style={style}>
      <img
        src={`${A}/moon-halo.svg`}
        alt=""
        className="fx-pulse absolute block max-w-none"
        style={{ width: 820 * scale, height: 820 * scale, left: -410 * scale, top: -410 * scale }}
      />
      <img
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
      className="relative h-[720px] outline-none lg:h-[780px]"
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
            <LuffySun size={116.3} style={{ left: "calc(50% + 51.8px)", top: 31.85 }} />
          </div>
          <div className="hidden dark:block">
            <Moon scale={0.42} style={{ left: "calc(50% + 105px)", top: 120 }} />
            <img src={`${A}/ghost-1.svg`} alt="" className="fx-ghost absolute left-[6%] top-[150px] block h-[59.8px] w-[46px] max-w-none opacity-90" />
            <img src={`${A}/ghost-3.svg`} alt="" className="fx-ghost-slow absolute left-[14%] top-[610px] block h-[52px] w-[40px] max-w-none opacity-90" />
          </div>
        </div>

        {/* 1440 × 780 stage, centred; scaled to the mobile frame's 0.923 below lg */}
        <div className="absolute left-1/2 top-0 h-[780px] w-[1440px] origin-top -translate-x-1/2 scale-[0.923] lg:scale-100">
          <div className="hidden dark:hidden xl:block">
            <SunFx style={{ left: 508, top: 45 }} />
            <LuffySun size={210} style={{ left: 1117, top: 63 }} />
          </div>
          <div className="hidden xl:dark:block">
            <Moon scale={1} style={{ left: 1240, top: 130 }} />
            <img src={`${A}/ghost-1.svg`} alt="" className="fx-ghost absolute left-[280px] top-[130px] block h-[59.8px] w-[46px] max-w-none" />
            <img src={`${A}/ghost-2.svg`} alt="" className="fx-ghost-slow absolute left-[40px] top-[200px] block h-[67.6px] w-[52px] max-w-none" />
            <img src={`${A}/ghost-3.svg`} alt="" className="fx-ghost absolute left-[1230px] top-[636px] block h-[52px] w-[40px] max-w-none [animation-delay:-3s]" />
          </div>
          <div className="dark:hidden">
            {clouds.map((c) => (
              <img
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

      {/* ---------- Copy (Figma 154:1297 / 341:29263) ---------- */}
      <div className="relative z-10 mx-auto flex w-[350px] max-w-[calc(100%-40px)] flex-col items-center gap-[18px] pt-[205px] text-center md:w-[640px] md:gap-[24px] lg:w-[835px] lg:gap-[29.47px] xl:pt-[141px]">
        <p className="flex items-center gap-[9.8px] font-mono text-[11px] uppercase leading-[1.45] tracking-[2.456px] text-[#2c4a63] dark:text-muted lg:text-[15.96px]">
          {/* Green "available" dot, nudged up to the capitals' centre (mono caps sit high in the line) */}
          <span aria-hidden className="relative block size-[9px] shrink-0 -translate-y-[0.16em] rounded-full bg-[#3CCB7F] lg:size-[12.28px]">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#3CCB7F] opacity-60" />
          </span>
          <span>
            Sailing for new crews · Abuja · <AbujaClock />
          </span>
        </p>
        <h1
          id="home-hero-title"
          className="font-serif text-[54px] italic leading-[1.15] tracking-[-1.84px] text-ink md:text-[78px] md:leading-[1.06] lg:text-[103.15px] lg:leading-[108.06px]"
        >
          I design products<span className="text-gold"> without ceilings</span>.
        </h1>
        <p className="font-serif text-[17px] leading-[1.45] text-[#27445c] dark:text-muted md:text-[21px] lg:w-[736.8px] lg:text-[25.79px] lg:leading-[36.84px]">
          I help startups and businesses turn ideas into products people actually use, through product strategy, UI/UX
          design and brand identity. Honest feedback, clear decisions, no filler.
        </p>
        <div className="flex flex-wrap justify-center gap-[12px] lg:gap-[17.19px] lg:pt-[9.8px]">
          <a href="#contact" className={buttonClass("primary", "lg:px-[34.38px] lg:py-[17.19px] lg:text-[19.65px]")}>
            Hire me
          </a>
          <Link
            href="/playdeck/colour-clash"
            className={buttonClass("ghost", "lg:border-[1.84px] lg:px-[34.38px] lg:py-[17.19px] lg:text-[19.65px]")}
          >
            Play the game ▸
          </Link>
        </div>
      </div>
    </section>
  );
}
