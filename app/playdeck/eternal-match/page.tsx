import type { Metadata } from "next";
import SiteChrome from "@/components/site/SiteChrome";
import EternalMatch from "@/components/games/eternal-match/EternalMatch";

export const metadata: Metadata = {
  title: "The Eternal Match · Playdeck — Naimat",
  description:
    "Game 002 on the Playdeck: a quiet game of chess against a ghost. Pick Team Skypiea or Team Thriller Bark, lock in your moves, and try not to lose to the dead. Your match is saved on this device.",
};

export default function EternalMatchPage() {
  return (
    <SiteChrome bare>
      <EternalMatch />
    </SiteChrome>
  );
}
