/* eslint-disable @next/next/no-img-element */
import { buttonClass, GlyphDivider, VoyageRoute } from "@/components/ui";
import { socials } from "@/lib/site";

const A = "/figma/home";
const dribbble = socials.find((s) => s.key === "dribbble")?.href ?? "https://dribbble.com/naimat-yunusa";

/** Contact chapter (Figma 154:1580 / 154:2015; mobile 341:33565). */
export default function Contact() {
  return (
    <section aria-label="Hire me" className="relative h-[560px] md:h-[584px]">
      {/* Backgrounds: a centred 1440 × 697 plate (1157 × 560 on phones), clipped to the section */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[560px] w-[1157px] -translate-x-1/2 md:h-[697px] md:w-[max(100%,1440px)]">
          {/* Skypiea */}
          <div className="absolute inset-0 overflow-hidden dark:hidden">
            <img
              src={`${A}/contact-skypiea.webp`}
              alt=""
              className="absolute left-[-6.77%] top-[-48.8%] block h-[132%] w-[113.52%] max-w-none object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#8cc6f2] via-[#8cc6f28c] via-[45%] to-[#8cc6f200] dark:hidden" />

          {/* Thriller Bark */}
          <div className="absolute inset-0 hidden dark:block">
            <img src={`${A}/contact-forest.webp`} alt="" className="absolute inset-0 block size-full max-w-none object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#241b52] via-[#241b5299] via-[45%] to-[#241b5200]" />
            <img src={`${A}/contact-forest-fog.svg`} alt="" className="absolute inset-x-0 top-0 block h-[102.9%] w-full max-w-none" />
          </div>
        </div>
        <div className="absolute left-1/2 top-0 hidden h-full w-[1440px] -translate-x-1/2 dark:block">
          <img
            src={`${A}/ghost-contact.svg`}
            alt=""
            className="home-float absolute left-[200px] top-[150px] hidden h-[65px] w-[50px] max-w-none md:block"
          />
        </div>
      </div>

      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[-89px] z-10 hidden -translate-x-1/2 md:block">
        <VoyageRoute height={186} />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[350px] flex-col items-center gap-[14px] pt-[90px] text-center md:max-w-none md:gap-[22px] md:px-10 md:pt-[120px]">
        <p className="font-mono text-[12px] leading-[1.45] tracking-[3px] text-gold md:text-[13px]">ROOM ON THE SHIP · HIRE ME NOW</p>
        <GlyphDivider className="hidden md:flex" />
        <h2 className="font-serif text-[52px] italic leading-[1.15] tracking-[-2px] text-ink md:text-[96px] md:leading-none">
          Got a big idea?
        </h2>
        <p className="font-serif text-[20px] italic leading-[1.45] text-muted md:text-[30px] md:leading-normal">
          Let&apos;s build it without a ceiling.
        </p>
        <div className="flex w-[260px] flex-col gap-[14px] md:w-auto md:flex-row md:pt-[14px]">
          <a href="#contact" className={buttonClass("primary", "w-full md:w-auto")}>
            Send me a message
          </a>
          <a
            href={dribbble}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("ghost", "w-full md:w-auto")}
          >
            See my Dribbble
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
