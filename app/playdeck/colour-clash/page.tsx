import type { Metadata } from "next";
import SiteChrome from "@/components/site/SiteChrome";
import ColourClash from "@/components/games/colour-clash/ColourClash";

export const metadata: Metadata = {
  title: "Colour Clash · Playdeck — Naimat",
  description:
    "Game 001 on the Playdeck: a Stroop-test reflex game. Tap the tile whose background matches the prompt, before the clock runs out.",
};

export default function ColourClashPage() {
  return (
    <SiteChrome bare>
      <ColourClash />
    </SiteChrome>
  );
}
