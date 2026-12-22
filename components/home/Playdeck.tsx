import Sym from "@/components/ui/Sym";
import Link from "next/link";
import { buttonClass } from "@/components/ui";
import { clashTiles, experiments, featuredGame } from "@/data/home";
import ChampionLog from "./ChampionLog";
import Chapter from "./Chapter";
import OpenLogPose from "./OpenLogPose";

/** Static Colour Clash preview (Figma "Game preview"). Decorative; the card's button opens the real game. */
function ClashPreview() {
  return (
    <div
      aria-hidden
      className="flex w-full flex-col gap-[10px] rounded-[2px] border border-ink/40 bg-deep p-[18px] lg:w-[460px] lg:shrink-0 lg:gap-[14px] lg:p-[24px]"
    >
      <div className="flex justify-between font-mono text-[10px] leading-none lg:text-[13px]">
        <span className="text-muted">SCORE 120</span>
        <span className="text-gold">STREAK 4</span>
      </div>
      <p className="text-center font-serif text-[25px] italic leading-none text-ink lg:text-[34px]">Find background: RED</p>
      <div className="grid grid-cols-2 gap-[10px] lg:gap-[12px]">
        {clashTiles.map((t) => (
          <div
            key={t.word}
            className="flex h-[61px] items-center justify-center rounded-[4px] font-mono text-[19px] tracking-[2px] lg:h-[80px] lg:text-[26px]"
            style={{ background: t.bg, color: t.fg }}
          >
            {t.word}
          </div>
        ))}
      </div>
      <div className="h-[6px] w-full overflow-hidden rounded-[4px] bg-[#d3e7f1] dark:bg-[#211f45] lg:h-[8px]">
        <div className="home-timer h-full w-[60.7%] rounded-[4px] bg-gold" />
      </div>
    </div>
  );
}

const cardClass =
  "group flex flex-col items-start gap-[6px] rounded-[2px] border border-ink/25 bg-surface px-[21px] py-[20px] text-left transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_10px_24px_rgb(var(--ink)/0.12)] dark:border-white/20 lg:flex-1 lg:gap-[10px] lg:px-[32px] lg:py-[30px]";

/** Chapter 05 · The Playdeck (Figma 154:1509; featured 154:1518, row 154:1544; mobile 341:33481). */
export default function Playdeck() {
  return (
    <Chapter
      id="playdeck"
      label="The Playdeck"
      log="LOG 05"
      title="The Playdeck"
      subtitle="Games and gadgets I rig up for fun. Most run right here, so go ahead and play."
    >
      <div className="mx-auto flex max-w-[1160px] flex-col gap-[18px] px-5 lg:gap-[56px]">
        {/* Featured experiment · Colour Clash */}
        <article className="flex flex-col gap-[18px] md:mx-auto md:max-w-[560px] lg:mx-0 lg:max-w-none lg:flex-row lg:items-center lg:gap-[48px] lg:rounded-[2px] lg:border-[1.5px] lg:border-ink/50 lg:bg-surface lg:px-[48px] lg:py-[44px]">
          <div className="flex flex-col items-start gap-[9.4px] lg:w-[520px] lg:shrink-0 lg:gap-[14px]">
            <p className="font-mono text-[11px] leading-none tracking-[1.35px] text-gold lg:text-[12px] lg:tracking-[2px]">
              {featuredGame.eyebrow}
            </p>
            <h3 className="font-serif text-[40px] italic leading-none tracking-[-0.67px] text-ink lg:text-[60px] lg:tracking-[-1px]">
              {featuredGame.title}
            </h3>
            <p className="font-serif text-[15px] leading-[1.45] text-muted lg:text-[20px] lg:leading-[29px]">{featuredGame.body}</p>
            <p className="whitespace-pre font-mono text-[11px] leading-none text-muted lg:text-[12px]">
              {"RIGGED IN  "}
              {featuredGame.meta}
            </p>
            <div className="pt-[4px]">
              <Link
                href={featuredGame.href}
                className={buttonClass("primary", "!px-[18.85px] !py-[10px] !text-[13px] lg:!px-[28px] lg:!py-[14px] lg:!text-[16px]")}
              >
                <Sym>{featuredGame.cta}</Sym>
                <span className="sr-only"> Colour Clash</span>
              </Link>
            </div>
          </div>
          <ClashPreview />
        </article>

        {/* Experiment cards */}
        <div className="flex flex-col gap-[18px] md:mx-auto md:w-full md:max-w-[560px] lg:mx-0 lg:max-w-none lg:flex-row lg:gap-[32px]">
          {experiments.map((x) => {
            const inner = (
              <>
                <span className="font-mono text-[11px] leading-none tracking-[1.35px] text-gold lg:text-[12px] lg:tracking-[2px]">{x.eyebrow}</span>
                <span className="font-serif text-[24px] italic leading-tight text-ink lg:text-[34px]">{x.title}</span>
                <span className="font-serif text-[15px] leading-[1.4] text-muted lg:max-w-[480px] lg:text-[18px] lg:leading-[26px]">{x.body}</span>
                <span className="font-mono text-[13px] text-link group-hover:underline lg:text-[14px]"><Sym>{x.href ? "Play the ghost ▸" : "Unroll the menu ▸"}</Sym></span>
              </>
            );
            return x.href ? (
              <Link key={x.title} href={x.href} className={cardClass}>
                {inner}
              </Link>
            ) : (
              <OpenLogPose key={x.title} className={cardClass}>
                {inner}
              </OpenLogPose>
            );
          })}
        </div>

        <ChampionLog />
      </div>
    </Chapter>
  );
}
