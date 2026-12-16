"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { playSfx } from "@/lib/sfx";

export type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  /** Switch theme straight away (with a short sound). Without `to`, toggles. */
  switchTheme: (to?: Theme) => void;
  /** Switch silently. */
  setThemeNow: (to: Theme) => void;
  contactOpen: boolean;
  setContactOpen: (open: boolean) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const THEME_STORAGE_KEY = "theme";

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [contactOpen, setContactOpenState] = useState(false);

  // The inline script in layout.tsx already set the class before paint; sync state to it.
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  const setThemeNow = useCallback((to: Theme) => {
    applyTheme(to);
    setTheme(to);
  }, []);

  const switchTheme = useCallback(
    (to?: Theme) => {
      const next: Theme = to ?? (document.documentElement.classList.contains("dark") ? "light" : "dark");
      if (next === theme) return;
      setThemeNow(next);
      playSfx(next === "dark" ? "ghost" : "sun");
    },
    [theme, setThemeNow],
  );

  const setContactOpen = useCallback((open: boolean) => {
    if (open && !document.querySelector("dialog[open]")) playSfx("denDen");
    setContactOpenState(open);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, switchTheme, setThemeNow, contactOpen, setContactOpen }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
