"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  parseThemePreference,
  resolveTheme,
  THEME_COLORS,
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type ThemePreference
} from "@/lib/theme";

type ThemeContextValue = {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  chooseTheme: (next: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readPreference(fallback: ThemePreference): ThemePreference {
  try {
    return parseThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return fallback;
  }
}

function applyTheme(preference: ThemePreference, systemDark: boolean): ResolvedTheme {
  const resolved = resolveTheme(preference, systemDark);
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.themePreference = preference;
  root.style.colorScheme = resolved;
  // Synchronize browser toolbar colors when a user overrides the OS preference.
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((tag) => {
    tag.content = THEME_COLORS[resolved];
  });
  return resolved;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Same initial server/client render; a small pre-hydration script sets the correct paint.
  const inMemoryPreference = useRef<ThemePreference>("system");
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [resolved, setResolved] = useState<ResolvedTheme>("dark");

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const next = readPreference(inMemoryPreference.current);
      inMemoryPreference.current = next;
      setPreference(next);
      setResolved(applyTheme(next, media.matches));
    };
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY || event.key === null) sync();
    };
    // A system preference change only alters the resolved appearance in auto mode.
    media.addEventListener("change", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function chooseTheme(next: ThemePreference) {
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    inMemoryPreference.current = next;
    setPreference(next);
    setResolved(applyTheme(next, systemDark));
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Manual switching remains functional when storage is blocked.
    }
  }

  return <ThemeContext.Provider value={{ preference, resolved, chooseTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
