import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { newerSnapshot } from "@/hooks/useMarketData";
import type { MarketSnapshot } from "@/lib/market/types";

const at = (generatedAt: string) => ({ generatedAt }) as MarketSnapshot;

describe("saved prices", () => {
  const older = at("2026-12-28T10:00:00.000Z");
  const newer = at("2026-12-28T12:00:00.000Z");
  it("never replaces newer prices with an older saved copy", () => {
    expect(newerSnapshot(older, newer)).toBe(newer);
    expect(newerSnapshot(newer, older)).toBe(newer);
    expect(newerSnapshot(older, undefined)).toBe(older);
  });
});

describe("installable app", () => {
  const { icons = [], screenshots = [], shortcuts = [] } = manifest();
  it("only points at files that exist", () => {
    for (const { src } of [...icons, ...screenshots]) expect(existsSync(`public${src}`), src).toBe(true);
  });
  it("opens every shortcut from the pages that are saved for offline use", () => {
    const worker = readFileSync("public/sw.js", "utf8");
    const pages = JSON.parse(worker.match(/const PAGES = (\[[^\]]+\])/)![1]) as string[];
    for (const { url } of shortcuts) expect(pages).toContain(url.split("?")[0]);
  });
});
