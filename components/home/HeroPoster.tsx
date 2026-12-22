"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import CountUp from "@/components/ui/CountUp";
import { wanted } from "@/data/home";
import "./poster.css";

/** HomeCover fires this when the intro starts to leave, so the poster flips in where it can be seen. */
export const COVER_LEAVING_EVENT = "home-cover-leaving";

/** The hero's wanted poster. Flips in on load (CSS), and again once the cover intro clears. */
export default function HeroPoster() {
  const [run, setRun] = useState(0);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    let timer = 0;
    const onLeave = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setWaiting(true);
      timer = window.setTimeout(() => {
        setWaiting(false);
        setRun((r) => r + 1);
      }, 550);
    };
    window.addEventListener(COVER_LEAVING_EVENT, onLeave);
    return () => {
      window.removeEventListener(COVER_LEAVING_EVENT, onLeave);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="hp-stage w-[min(330px,86vw)] lg:w-[392px]" data-waiting={waiting}>
      <div key={run} className="hp-card wp-shadow">
        <div className="wp-paper flex flex-col items-center px-[26px] pb-[24px] pt-[26px] text-center lg:px-[30px] lg:pb-[28px] lg:pt-[32px]">
          <p className="wp-wanted text-[56px] lg:text-[68px]">WANTED</p>
          <div className="mt-[14px] w-full border-[3px] border-[#3a2412] bg-[#d9c492] p-[3px]">
            <img
              src="/figma/menu/naimat-photo.jpg"
              alt="Black-and-white portrait of Naimat in a headscarf and hoop earrings"
              width={450}
              height={600}
              fetchPriority="high"
              className="block aspect-square w-full object-cover object-[50%_46%] sepia-[0.28]"
            />
          </div>
          <h1 id="home-hero-title" className="wp-wanted mt-[16px] text-[52px] lg:text-[62px]">
            {wanted.name}
          </h1>
          <p className="mt-[8px] font-serif text-[20px] italic leading-[1.25] lg:text-[23px]">{wanted.crime}</p>
          <span aria-hidden className="mt-[14px] h-px w-full bg-[#3a2412]/40" />
          <p className="mt-[12px] flex items-center justify-center gap-[10px]">
            <img src="/figma/home/coin-1.svg" alt="" className="size-[34px] shrink-0" />
            <CountUp key={run} to={wanted.bounty} delay={650} ms={1100} className="font-serif text-[44px] font-medium leading-none lg:text-[50px]" />
            <span className="text-left font-mono text-[14px] uppercase leading-[1.25] tracking-[1.5px]">
              <span className="sr-only">Bounty: </span>
              {wanted.bountyUnit}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
