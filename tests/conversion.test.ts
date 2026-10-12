import { describe, expect, it } from "vitest";
import { convertMarketAmount, formatAmountInput, parsePersianAmount, quoteInToman } from "@/lib/conversion/catalog";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";
const date = "2026-10-11T18:00:00.000Z";
const asset = (price: number, currency = "IRT", extra: Partial<MarketAsset> = {}): MarketAsset => ({
  symbol: "TEST", title: "آزمایشی", price, open: null, high: null, low: null, previousClose: null, change: null, changePercent: null, currency, unit: "unit", unitSize: 1,
  timestamp: date, timestampJalali: null, timestampTehran: null, stale: false, quality: [], ...extra
});
const snapshot = { generatedAt: date, usd: asset(100_000), eur: asset(110_000), gold18: asset(10_000_000), btc: asset(90_000, "USD"), coins: { emami: asset(100_000_000) } } as MarketSnapshot;
describe("market conversion", () => {
  it("converts local FX both directions", () => {
    expect(convertMarketAmount(snapshot, 1_000_000, "IRT", "USD").value).toBe(10);
    expect(convertMarketAmount(snapshot, 5, "EUR", "USD").value).toBeCloseTo(5.5);
  });
  it("converts grams to coins with units intact", () => expect(convertMarketAmount(snapshot, 10, "GOLD18", "EMAMI").value).toBe(1));
  it("converts USD-denominated crypto through free-market USD", () => expect(quoteInToman(snapshot, "BTC").priceInToman).toBe(9_000_000_000));
  it("uses unit_size", () => {
    const sample = { ...snapshot, eur: asset(1_100_000, "IRT", { unitSize: 10 }) };
    expect(convertMarketAmount(sample, 1, "EUR", "IRT").value).toBe(110_000);
  });
  it("rejects stale or bad quotes", () => {
    const sample = { ...snapshot, usd: asset(100_000, "IRT", { stale: true }) };
    expect(convertMarketAmount(sample, 1, "USD", "IRT").value).toBeNull();
    expect(convertMarketAmount(sample, 1, "BTC", "IRT").value).toBeNull();
  });
  it("rejects old timestamps even if stale is false", () => {
    const sample = { ...snapshot, usd: asset(100_000, "IRT", { timestamp: "2021-01-01T00:00:00Z" }) };
    expect(convertMarketAmount(sample, 1, "USD", "IRT").reason).toContain("۷۲ ساعت");
  });
  it("rejects invalid amounts", () => expect(convertMarketAmount(snapshot, -1, "USD", "IRT").value).toBeNull());
  it("allows same currency without live quote", () => expect(convertMarketAmount(snapshot, 2, "IRT", "IRT").value).toBe(2));
  it("parses Persian and Arabic numerals", () => {
    expect(parsePersianAmount("۱۲٬۳۴۵٫۷۵")).toBe(12345.75);
    expect(parsePersianAmount("١,٢٥٠.۵")).toBe(1250.5);
    expect(parsePersianAmount("1e5")).toBeNull();
  });

  it("groups typed amounts by thousands and stays parseable", () => {
    expect(formatAmountInput("10000000")).toBe("10,000,000");
    expect(formatAmountInput("۱۲۳۴۵۶۷٫۵")).toBe("1,234,567.5");
    expect(formatAmountInput("1,2345")).toBe("12,345");
    expect(formatAmountInput("0012")).toBe("12");
    expect(formatAmountInput(".5")).toBe("0.5");
    expect(formatAmountInput("12.3.4")).toBe("12.34");
    expect(formatAmountInput("abc")).toBe("");
    expect(parsePersianAmount(formatAmountInput("98765432.25"))).toBe(98765432.25);
  });
});
