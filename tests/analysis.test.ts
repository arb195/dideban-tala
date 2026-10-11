import { describe, expect, it } from "vitest";
import {
  calculateBubbleAmount,
  calculateBubblePercent,
  calculateTheoreticalMesghal,
  selectBubbleMarketSource
} from "@/lib/analysis/bubble";
import { calculateConfidence } from "@/lib/analysis/confidence";
import { calculateMomentum, calculateMomentumScore } from "@/lib/analysis/momentum";
import {
  calculateBubbleScore,
  calculateOpportunityScore,
  classifySignal
} from "@/lib/analysis/score";
import { formatPercent, formatToman } from "@/lib/formatters";
import { buildSymbolMap, lookupSymbol } from "@/lib/market/provider";
import type { MarketAsset } from "@/lib/market/types";

function asset(overrides: Partial<MarketAsset> = {}): MarketAsset {
  return {
    symbol: "TEST",
    title: "تست",
    price: 100,
    open: 95,
    high: 105,
    low: 90,
    previousClose: 98,
    change: 2,
    changePercent: 2,
    currency: "IRT",
    unit: "unit",
    unitSize: 1,
    timestamp: "2026-10-04T10:00:00.000Z",
    timestampTehran: "2026-10-04T13:30:00+03:30",
    timestampJalali: "1405/07/12 13:30:00",
    stale: false,
    quality: [],
    ...overrides
  };
}

describe("bubble calculations", () => {
  it("calculates theoretical mesghal", () => {
    const theoretical = calculateTheoreticalMesghal(4000, 250000);
    expect(theoretical).not.toBeNull();
    expect(theoretical!).toBeCloseTo(104_447_368.97, 2);
  });

  it("calculates bubble amount and percent", () => {
    const theoretical = calculateTheoreticalMesghal(4000, 250000)!;
    const amount = calculateBubbleAmount(102_000_000, theoretical);
    const percent = calculateBubblePercent(102_000_000, theoretical);
    expect(amount).toBeCloseTo(-2_447_368.97, 2);
    expect(percent).toBeCloseTo(-2.34315, 4);
  });

  it("protects invalid denominator", () => {
    expect(calculateBubblePercent(100, 0)).toBeNull();
    expect(calculateTheoreticalMesghal(0, 250000)).toBeNull();
  });

  it("uses non-stale fallback market source", () => {
    const transfer = asset({ symbol: "GOLD_MELTED_TRANSFER", stale: true });
    const mesghal = asset({ symbol: "GOLD_MESGHAL_IRR", stale: false });
    const result = selectBubbleMarketSource({ transfer, mesghal, futures: null });
    expect(result?.source).toBe("GOLD_MESGHAL_IRR");
  });
});

describe("opportunity scoring", () => {
  it("calculates bubble score", () => {
    expect(calculateBubbleScore(-4)).toBe(100);
    expect(calculateBubbleScore(-2)).toBe(75);
    expect(calculateBubbleScore(0)).toBe(50);
    expect(calculateBubbleScore(4)).toBe(0);
  });

  it("calculates momentum and momentum score", () => {
    const momentum = calculateMomentum(1, 2, -0.5);
    expect(momentum).toBeCloseTo(1.0, 6);
    expect(calculateMomentumScore(momentum)).toBe(60);
  });

  it("calculates final score without early rounding", () => {
    expect(calculateOpportunityScore(75, 60)).toBeCloseTo(71.25, 8);
  });

  it("classifies signals", () => {
    expect(classifySignal(80)).toBe("STRONG_BUY");
    expect(classifySignal(65)).toBe("BUY");
    expect(classifySignal(45)).toBe("NEUTRAL");
    expect(classifySignal(30)).toBe("SELL");
    expect(classifySignal(29.99)).toBe("STRONG_SELL");
    expect(classifySignal(null)).toBe("DATA_UNAVAILABLE");
  });
});

describe("confidence", () => {
  it("penalizes stale critical input", () => {
    const result = calculateConfidence({
      assets: [asset({ stale: true })],
      theoreticalDifferencePercent: 0,
      timestampSkewMinutes: 0
    });
    expect(result.confidence).toBe(60);
  });

  it("applies divergence and timestamp penalties", () => {
    const result = calculateConfidence({
      assets: [asset()],
      theoreticalDifferencePercent: 2.5,
      timestampSkewMinutes: 60
    });
    expect(result.confidence).toBe(60);
  });
});

describe("formatters", () => {
  it("formats toman with separators", () => {
    expect(formatToman(26_455_000)).toBe("26,455,000 تومان");
    expect(formatToman(null)).toBe("—");
  });

  it("formats percent safely", () => {
    expect(formatPercent(2.34)).toBe("2.34٪");
    expect(formatPercent(Number.NaN)).toBe("—");
  });
});

describe("symbol lookup", () => {
  it("finds by symbol regardless of array position", () => {
    const map = buildSymbolMap({
      currency: [
        { symbol: "OTHER", price: 1 },
        {
          symbol: "USD_IRR_FREE",
          name_fa: "دلار آمریکا (بازار آزاد)",
          name_en: "US Dollar",
          category: "currency",
          market: "iran_free",
          currency: "IRT",
          unit: "unit",
          unit_size: 1,
          price: 270310,
          bid: null,
          ask: null,
          open: null,
          high: 272020,
          low: 269960,
          prev_close: 267900,
          change: 2410,
          change_pct: 0.9,
          volume: null,
          market_status: null,
          timestamp: "2026-10-04T09:51:27.000Z",
          timestamp_tehran: "2026-10-04T13:21:27+03:30",
          timestamp_jalali: "1405/07/12 13:21:27",
          checked_at: "2026-10-04T10:29:55.992Z",
          source: "tgju",
          stale: false,
          quality: []
        }
      ]
    });

    const usd = lookupSymbol(map, "USD_IRR_FREE");
    expect(usd?.price).toBe(270310);
    expect(usd?.symbol).toBe("USD_IRR_FREE");
  });
});
