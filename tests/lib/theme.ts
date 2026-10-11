/** The persisted choice is separate from the currently resolved system theme. */
export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "dideban-theme-preference";

export const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: "#f6f7f5",
  dark: "#090a0b"
};

export function parseThemePreference(value: unknown): ThemePreference {
  return value === "light" || value === "dark" || value === "system" ? value : "system";
}

export function resolveTheme(preference: ThemePreference, systemDark: boolean): ResolvedTheme {
  return preference === "system" ? (systemDark ? "dark" : "light") : preference;
}
