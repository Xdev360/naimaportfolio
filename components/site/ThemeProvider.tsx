"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { playSfx, themeCueEnabled } from "@/lib/sfx";

export type Theme = "light" | "dark";

/** While set, ThemeTransition plays the sunset (to dark) or sunrise (to light) over the page. */
export type TransitionState = { to: Theme } | null;

type ThemeContextValue = {
  theme: Theme;
  transition: TransitionState;
  /** Switch with the sunset / sunrise (a quick crossfade under reduced motion). Without `to`, toggles. */
  switchTheme: (to?: Theme) => void;
  /** Switch instantly and silently, no cinematic. */
  setThemeNow: (to: Theme) => void;
  contactOpen: boolean;
  setContactOpen: (open: boolean) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const THEME_STORAGE_KEY = "theme";
/** Length of the sunset / sunrise. The theme class flips at FLIP_MS, while the sky covers the page. */
export const TRANSITION_MS = 1900;
const FLIP_MS = 900;
const THEME_COLOR: Record<Theme, string> = { light: "#f8fcfe", dark: "#17162f" };

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", THEME_COLOR[theme]));
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [transition, setTransition] = useState<TransitionState>(null);
  const [contactOpen, setContactOpenState] = useState(false);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  // The inline script in layout.tsx (stored choice, else the system preference) already set the class before paint; sync state to it.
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

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // A plain, fast crossfade where the browser can do one; otherwise the colours simply change.
        const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
        if (doc.startViewTransition) doc.startViewTransition(() => setThemeNow(next));
        else setThemeNow(next);
        return;
      }

      const stopCue = themeCueEnabled() ? playSfx(next === "dark" ? "toDark" : "toLight") : null;
      busy.current = true;
      setTransition({ to: next });
      timers.current.push(
        window.setTimeout(() => setThemeNow(next), FLIP_MS),
        window.setTimeout(() => {
          setTransition(null);
          busy.current = false;
          stopCue?.();
        }, TRANSITION_MS),
      );
    },
    [theme, setThemeNow],
  );

  const setContactOpen = useCallback((open: boolean) => {
    // Home has the form on the page: sail down to it. Everywhere else it opens as a dialog.
    const section = document.getElementById("contact");
    if (open && section) {
      window.setTimeout(() => {
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        section.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
        section.focus({ preventScroll: true });
      }, 60); // after the menu has let go of the page scroll
      return;
    }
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
