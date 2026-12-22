"use client";

import { OPEN_LOG_POSE_EVENT } from "@/data/playdeck";

/** Unrolls the Log Pose menu (SiteChrome listens for the event). */
export default function OpenLogPose({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event(OPEN_LOG_POSE_EVENT))}>
      {children}
    </button>
  );
}
