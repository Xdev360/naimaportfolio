import type { Metadata } from "next";
import PlaydeckPage from "@/components/playdeck/PlaydeckPage";
import SiteChrome from "@/components/site/SiteChrome";

export const metadata: Metadata = {
  title: "The Playdeck — Naimat",
  description: "Games and gadgets Naimat rigs up for fun: Colour Clash, The Eternal Match and more. Most run right here.",
};

export default function Page() {
  return (
    <SiteChrome className="page-sky">
      <PlaydeckPage />
    </SiteChrome>
  );
}
