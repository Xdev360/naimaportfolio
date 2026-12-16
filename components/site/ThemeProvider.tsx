"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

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
  /** Switch with the octopus / Brook transition (skipped for reduced motion). */
  switchTheme: (to?: Theme) => void;
  /** Switch instantly, no cinematic. */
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
  const [contactOpen, setContactOpen] = useState(false);
  const timers = useRef<number[]>([]);

  // The inline script in layout.tsx already set the class before paint; sync state to it.
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    return () => timers.current.forEach(clearTimeout);
  }, []);

  const setThemeNow = useCallback((to: Theme) => {
    applyTheme(to);
    setTheme(to);
  }, []);

  const switchTheme = useCallback(
    (to?: Theme) => {
      const next: Theme = to ?? (theme === "light" ? "dark" : "light");
      if (next === theme || transition) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        setThemeNow(next);
        return;
      }

      setTransition({ to: next, phase: "leaving" });
      timers.current.push(
        window.setTimeout(() => {
          setThemeNow(next);
          setTransition({ to: next, phase: "arriving" });
        }, LEAVE_MS),
        window.setTimeout(() => setTransition(null), LEAVE_MS + ARRIVE_MS),
      );
    },
    [theme, transition, setThemeNow],
  );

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
