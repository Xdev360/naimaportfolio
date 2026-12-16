"use client";

import { useEffect, useState } from "react";
import BottleMenu from "./BottleMenu";
import ContactDialog from "./ContactDialog";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import SoundToggle from "./SoundToggle";
import ThemeTransition from "./ThemeTransition";

/**
 * Header + footer + global overlays around a page.
 * Pages render inside <SiteChrome>; the cover intro and full-screen games opt out with `bare`.
 */
export default function SiteChrome({
  children,
  bare = false,
  className = "",
}: {
  children: React.ReactNode;
  bare?: boolean;
  className?: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  // The Playdeck page (and anything else) can open the Log Pose with a window event.
  useEffect(() => {
    const openLogPose = () => setMenuOpen(true);
    window.addEventListener("open-log-pose", openLogPose);
    return () => window.removeEventListener("open-log-pose", openLogPose);
  }, []);

  return (
    <>
      {!bare && <SiteHeader onOpenMenu={() => setMenuOpen(true)} menuOpen={menuOpen} />}
      <main id="main" className={className}>
        {children}
      </main>
      {!bare && <SiteFooter />}
      <BottleMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <ContactDialog />
      <ThemeTransition />
      <SoundToggle />
    </>
  );
}
