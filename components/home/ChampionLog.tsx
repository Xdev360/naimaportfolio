"use client";

import Sym from "@/components/ui/Sym";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CHAMPION_EVENT, loadChampion, type ChampionData, type Winner } from "@/lib/champion";

const SHOW = 6;
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Who won the last Eternal Match, and the few before it. Shared by every visitor when a store is connected. */
export default function ChampionLog() {
  const [data, setData] = useState<ChampionData | null>(null);

  useEffect(() => {
    let live = true;
    const load = () => void loadChampion().then((d) => live && setData(d));
    load();
    window.addEventListener(CHAMPION_EVENT, load);
    return () => {
      live = false;
      window.removeEventListener(CHAMPION_EVENT, load);
    };
  }, []);

  const shared = data?.shared ?? false;
  const results = data?.results.slice(0, SHOW) ?? [];
  const latest = results[0];
  const who = (w: Winner) => (w === "computer" ? "The computer" : w === "draw" ? "Nobody, a draw" : shared ? "A visitor" : "You");

  return (
    <section
      id="champion"
      aria-labelledby="champion-title"
      className="scroll-mt-[90px] border-[1.5px] border-ink/40 bg-surface px-[21px] py-[22px] md:mx-auto md:w-full md:max-w-[560px] lg:mx-0 lg:max-w-none lg:px-[48px] lg:py-[36px]"
    >
      <div className="flex flex-col gap-[20px] lg:flex-row lg:items-start lg:gap-[64px]">
        <div className="flex flex-col items-start gap-[10px] lg:w-[400px] lg:shrink-0">
          <p className="font-mono text-[11px] leading-none tracking-[1.35px] text-gold lg:text-[12px] lg:tracking-[2px]">THE ETERNAL MATCH · WINNER LOG</p>
          <h3 id="champion-title" className="font-serif text-[26px] italic leading-tight text-ink lg:text-[34px]">
            {data && !shared ? "Your record" : "Current champion"}
          </h3>
          <p className="font-serif text-[34px] leading-none text-ink lg:text-[44px]" role="status">
            <Sym>{!data ? "…" : latest ? `${latest.winner === "draw" ? "" : "♛ "}${who(latest.winner)}` : "No one yet"}</Sym>
          </p>
          <p className="font-serif text-[16px] leading-[1.4] text-muted lg:text-[18px]">
            {!data
              ? "Reading the log…"
              : latest
              ? shared
                ? "The latest winner, the same for everyone who visits."
                : "The latest result of the matches you finished on this device."
              : "Finish a match and the result lands here."}
          </p>
          <Link href="/playdeck/eternal-match" className="font-mono text-[13px] text-link underline-offset-4 hover:underline lg:text-[14px]">
            <Sym>{latest?.winner === "computer" ? "Take the title back ▸" : "Play for the title ▸"}</Sym>
          </Link>
        </div>

        <div className="flex-1">
          <p className="font-mono text-[12px] tracking-[1px] text-ink">Recent results</p>
          {results.length ? (
            <ol className="mt-[8px]">
              {results.map((r) => (
                <li key={r.at} className="flex items-baseline justify-between gap-4 border-b border-ink/20 py-[9px] font-serif text-[17px] text-ink">
                  <span>{who(r.winner)}</span>
                  <span className="text-right font-mono text-[12px] text-muted">
                    {Math.ceil(r.moves / 2)} moves · {date.format(r.at)}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-[8px] border-b border-ink/20 py-[9px] font-serif text-[17px] text-muted">{data ? "The page is still blank." : "Reading the log…"}</p>
          )}
        </div>
      </div>
    </section>
  );
}
