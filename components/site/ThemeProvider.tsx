"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { hush, playSfx, say } from "@/lib/sfx";

export type Theme = "light" | "dark";

/**
 * A theme switch is a short cinematic (see ThemeTransition):
 *   "leaving"  – the current island is still shown, the traveller appears
 *   "arriving" – the theme class has flipped, the new island fades in
 */
export type TransitionState = { to: Theme; phase: "leaving" | "arriving" } | null;

type ThemeContextValue = {
  theme: Theme;
  transition: TransitionState;
  /** Switch with the octopus / Brook cinematic (instant under reduced motion). Without `to`, toggles. */
  switchTheme: (to?: Theme) => void;
  /** Switch instantly and silently, no cinematic. */
  setThemeNow: (to: Theme) => void;
  contactOpen: boolean;
  setContactOpen: (open: boolean) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const THEME_STORAGE_KEY = "theme";
/** Total cinematic length; the class flips at LEAVE_MS. */
export const LEAVE_MS = 1400;
export const ARRIVE_MS = 1400;

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [transition, setTransition] = useState<TransitionState>(null);
  const [contactOpen, setContactOpenState] = useState(false);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  // The inline script in layout.tsx already set the class before paint; sync state to it.
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const setThemeNow = useCallback((to: Theme) => {
    applyTheme(to);
    setTheme(to);
  }, []);

  const switchTheme = useCallback(
    (to?: Theme) => {
      if (busy.current) return;
      const next: Theme = to ?? (document.documentElement.classList.contains("dark") ? "light" : "dark");
      if (next === theme) return;

      // The sound is cut off the moment the switch finishes, so nothing plays late.
      hush();
      const stopSound = playSfx(next === "dark" ? "toDark" : "toLight");
      // Brook's laugh as he rises out of the fog (dropped if the voice can't start in time).
      if (next === "light")
        say("ヨホホホホ！", { lang: "ja-JP", pitch: 0.7, rate: 1.05, delayMs: 300, maxStartMs: 1000, fallback: "Yo ho ho ho ho!" });
      const finishSound = () => {
        stopSound();
        hush();
      };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setThemeNow(next);
        timers.current.push(window.setTimeout(finishSound, 1500));
        return;
      }

      busy.current = true;
      setTransition({ to: next, phase: "leaving" });
      timers.current.push(
        window.setTimeout(() => {
          setThemeNow(next);
          setTransition({ to: next, phase: "arriving" });
        }, LEAVE_MS),
        window.setTimeout(() => {
          setTransition(null);
          busy.current = false;
          finishSound();
        }, LEAVE_MS + ARRIVE_MS),
      );
    },
    [theme, setThemeNow],
  );

  const setContactOpen = useCallback((open: boolean) => {
    if (open && !document.querySelector("dialog[open]")) playSfx("denDen");
    setContactOpenState(open);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, transition, switchTheme, setThemeNow, contactOpen, setContactOpen }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
