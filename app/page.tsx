/* eslint-disable @next/next/no-img-element */
import SiteChrome from "@/components/site/SiteChrome";
import About from "@/components/home/About";
import Contact from "@/components/home/Contact";
import Crew from "@/components/home/Crew";
import Hero from "@/components/home/Hero";
import HomeCover from "@/components/home/HomeCover";
import Playdeck from "@/components/home/Playdeck";
import SailingCode from "@/components/home/SailingCode";
import TreasureChest from "@/components/home/TreasureChest";
import Voyages from "@/components/home/Voyages";

/** Home · "01 Home" (Figma 154:1252 light / 154:1645 dark; mobile 341:29114 / 341:33575). */
export default function HomePage() {
  return (
    <SiteChrome className="page-sky">
      <HomeCover />
      <div className="relative overflow-x-clip">
        {/* Thriller Bark fog bands across the whole page (Figma 175:1191) */}
        <img
          src="/figma/home/page-fog.svg"
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden size-full max-w-none dark:block"
        />
        <Hero />
        <About />
        <TreasureChest />
        <Crew />
        <SailingCode />
        <Playdeck />
        <Voyages />
        <Contact />
      </div>
    </SiteChrome>
  );
}
