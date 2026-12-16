"use client";

import { useEffect, useState } from "react";
import { onSfxChange, playSfx, setSfxEnabled, sfxEnabled } from "@/lib/sfx";

/** Bottom-left speaker button: turns every sound on the site on or off (remembered on this device). */
export default function SoundToggle() {
  const [on, setOn] = useState<boolean | null>(null);

  useEffect(() => {
    setOn(sfxEnabled());
    return onSfxChange(setOn);
  }, []);

  if (on === null) return null;

  return (
    <button
      type="button"
      onClick={() => {
        setSfxEnabled(!on);
        if (!on) playSfx("coin");
      }}
      aria-pressed={!on}
      aria-label={on ? "Turn sound off" : "Turn sound on"}
      title={on ? "Sound on" : "Sound off"}
      className="fixed bottom-5 left-5 z-[60] flex size-11 items-center justify-center rounded-full border border-ink/30 bg-surface/90 text-ink shadow-[0_6px_16px_rgb(var(--ink)/0.18)] backdrop-blur transition-transform hover:-translate-y-0.5 print:hidden"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" strokeLinejoin="round" />
        {on ? (
          <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" strokeLinecap="round" />
        ) : (
          <path d="M16 9.5l5 5M21 9.5l-5 5" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}
