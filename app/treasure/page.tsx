import type { Metadata } from "next";
import SiteChrome from "@/components/site/SiteChrome";
import TreasureIndex from "@/components/treasure/TreasureIndex";

export const metadata: Metadata = {
  title: "All treasure — Naimat, product designer in Abuja",
  description:
    "Client work, brand identity and product design by Naimat: Mylo, ChatGrow, SmartSMB Advisory, Haven Estates, Ideasha and Event.",
};

export default function Page() {
  return (
    <SiteChrome className="treasure-sky">
      <TreasureIndex />
    </SiteChrome>
  );
}
