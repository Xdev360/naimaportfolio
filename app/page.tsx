import SiteChrome from "@/components/site/SiteChrome";
import About from "@/components/home/About";
import Contact from "@/components/home/Contact";
import Crew from "@/components/home/Crew";
import Hero from "@/components/home/Hero";
import HomeCover from "@/components/home/HomeCover";
import LedgerStrip from "@/components/home/LedgerStrip";
import Playdeck from "@/components/home/Playdeck";
import SailingCode from "@/components/home/SailingCode";
import TreasureChest from "@/components/home/TreasureChest";
import Voyages from "@/components/home/Voyages";

/**
 * On visits that will open with the cover: fetch its art right away instead of after the scripts wake up, and
 * hold everything below the hero back (home.css, .home-below) so hidden photos do not compete with it.
 * HomeCover lifts data-cover as it leaves; the timer lifts it if the cover never manages to open.
 */
const coverPreload = `
try {
  if (!location.hash && sessionStorage.getItem("home-cover-seen") !== "1") {
    var root = document.documentElement;
    root.dataset.cover = "up";
    setTimeout(function () { if (!document.querySelector(".home-cover")) delete root.dataset.cover; }, 8000);
    ["cover/ring-620", "home/cover-sky", "cover/ring-880"].forEach(function (f) {
      var l = document.createElement("link");
      l.rel = "preload"; l.as = "image"; l.fetchPriority = "high"; l.href = "/figma/" + f + ".webp";
      document.head.appendChild(l);
    });
    var ship = document.createElement("link");
    ship.rel = "preload"; ship.as = "image"; ship.fetchPriority = "high";
    ship.imageSrcset = "/figma/home/cover-ship-560.webp 560w, /figma/home/cover-ship-820.webp 820w";
    ship.imageSizes = "(max-width: 767px) 320px, 408px";
    document.head.appendChild(ship);
  }
} catch (e) {}
`;

/** Home · "01 Home" (Figma 154:1252 light / 154:1645 dark; mobile 341:29114 / 341:33575). */
export default function HomePage() {
  return (
    <SiteChrome className="page-sky">
      <script dangerouslySetInnerHTML={{ __html: coverPreload }} />
      <HomeCover />
      <div className="relative overflow-x-clip">
        <div aria-hidden className="page-fog pointer-events-none absolute inset-0 hidden dark:block" />
        <Hero />
        <div className="home-below">
          <LedgerStrip />
          <About />
          <TreasureChest />
          <Crew />
          <SailingCode />
          <Playdeck />
          <Voyages />
          <Contact />
        </div>
      </div>
    </SiteChrome>
  );
}
