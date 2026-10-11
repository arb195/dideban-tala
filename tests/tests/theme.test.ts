import { describe, expect, it } from "vitest";
import { parseThemePreference, resolveTheme, THEME_COLORS } from "@/lib/theme";

describe("appearance preference", () => {
  it("defaults to automatic for missing or unknown persisted values", () => {
    expect(parseThemePreference(null)).toBe("system");
    expect(parseThemePreference("other")).toBe("system");
    expect(parseThemePreference("light")).toBe("light");
    expect(parseThemePreference("dark")).toBe("dark");
    expect(parseThemePreference("system")).toBe("system");
  });

  it("follows OS appearance only while automatic is selected", () => {
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("provides toolbar background colors for both modes", () => {
    expect(THEME_COLORS.light).not.toBe(THEME_COLORS.dark);
  });
});
