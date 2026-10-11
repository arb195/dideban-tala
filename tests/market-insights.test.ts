import { describe, expect, it } from "vitest";
import { calculateCoinPremium, dailyMarketReading, dailyPricePosition, indicativeEurUsdRate } from "@/lib/analysis/market-insights";
import { buildSymbolMap, lookupSymbol } from "@/lib/market/provider";
import type { MarketAsset } from "@/lib/market/types";

function makeAsset(overrides: Partial<MarketAsset> = {}): MarketAsset {
  return {
    symbol: "TEST", title: "نمونه", price: 100, open: 98, high: 120, low: 80,
    previousClose: 95, change: 5, changePercent: 5, currency: "IRT", unit: "unit", unitSize: 1,
    timestamp: "2026-10-11T16:00:00Z", timestampTehran: null, timestampJalali: null,
    stale: false, quality: [], ...overrides
  };
}

describe("currency snapshot insights", () => {
  it("derives the indicative EUR/USD rate from consistent IRT snapshots", () => {
    expect(indicativeEurUsdRate(makeAsset({price: 200_000}), makeAsset({price: 230_000}))).toBeCloseTo(1.15);
  });
  it("rejects stale, mixed-units, and out-of-sync cross rates", () => {
    const usd = makeAsset({price: 200_000});
    expect(indicativeEurUsdRate(usd, makeAsset({price: 230_000, stale: true}))).toBeNull();
    expect(indicativeEurUsdRate(usd, makeAsset({price: 230_000, currency: "IRR"}))).toBeNull();
    expect(indicativeEurUsdRate(usd, makeAsset({price: 230_000, timestamp: "2026-10-11T14:00:00Z"}))).toBeNull();
    expect(indicativeEurUsdRate(usd, makeAsset({price: 230_000, quality: ["spike"]}))).toBeNull();
  });
  it("computes bounded daily position only with consistent data", () => {
    expect(dailyPricePosition(makeAsset())).toBe(50);
    expect(dailyPricePosition(makeAsset({price: 120}))).toBe(100);
    expect(dailyPricePosition(makeAsset({price: 75}))).toBeNull();
    expect(dailyPricePosition(makeAsset({high: 70}))).toBeNull();
  });
  it("does not infer a trend when data is old or bad", () => {
    expect(dailyMarketReading(makeAsset({stale: true})).tone).toBe("neutral");
    expect(dailyMarketReading(makeAsset({changePercent: -0.5})).tone).toBe("negative");
  });
});

describe("coin premiums", () => {
  it("uses the provider bubble and the correct theoretical denominator", () => {
    const result = calculateCoinPremium(makeAsset({price: 110}), makeAsset({price: 10}));
    expect(result).toEqual({amount: 10, theoreticalPrice: 100, percent: 10});
  });
  it("accepts negative bubbles", () => {
    const result = calculateCoinPremium(makeAsset({price: 90}), makeAsset({price: -10}));
    expect(result?.percent).toBe(-10);
  });
  it("rejects impossible baselines, stale and inconsistent snapshots", () => {
    expect(calculateCoinPremium(makeAsset({price: 100}), makeAsset({price: 100}))).toBeNull();
    expect(calculateCoinPremium(makeAsset({price: 100}), makeAsset({price: 20, stale: true}))).toBeNull();
    expect(calculateCoinPremium(makeAsset({price: 100}), makeAsset({price: 20, timestamp: "2026-10-11T14:00:00Z"}))).toBeNull();
    expect(calculateCoinPremium(makeAsset({price: 100, quality: ["ohlc_inconsistent"]}), makeAsset({price: 20}))).toBeNull();
    expect(calculateCoinPremium(makeAsset({price: 100}), makeAsset({price: null}))).toBeNull();
  });
});

describe("new market symbols", () => {
  it("reads euro, dirham, pound, bahar and bahar bubble from any category ordering", () => {
    const symbols = ["EUR_IRR_FREE", "AED_IRR_FREE", "GBP_IRR_FREE", "COIN_BAHAR_IRR", "COIN_BAHAR_BUBBLE_IRR"];
    const categories = {
      coin: symbols.slice(3).map(symbol => ({symbol, price: 120, name_fa: symbol})),
      currency: symbols.slice(0, 3).map(symbol => ({symbol, price: 200, name_fa: symbol}))
    };
    const map = buildSymbolMap(categories);
    symbols.forEach(symbol => expect(lookupSymbol(map, symbol)?.symbol).toBe(symbol));
  });
});
