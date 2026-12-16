import type { Metadata } from "next";
import CvPage from "@/components/cv/CvPage";
import SiteChrome from "@/components/site/SiteChrome";

export const metadata: Metadata = {
  title: "CV — Naimat, product designer in Abuja",
  description:
    "Naimat's CV: product designer in Abuja (GMT+1). Roles at STAX Nigeria, ChatGrow, TENJO Designs and Wintech Studio; B.Sc. Computer Science; product, UI/UX and brand design.",
};

export default function Page() {
  return (
    <SiteChrome className="page-sky">
      <CvPage />
    </SiteChrome>
  );
}
