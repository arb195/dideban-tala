import { describe, expect, it } from "vitest";
import {
  bubbleSignFor,
  detectEvents,
  tehranClock,
  type NotifyState
} from "@/lib/notifications/events";
import { buildMarketStatusText, buildMessage } from "@/lib/notifications/messages";
import { mergeTelegramRecipients, parseTelegramCommand } from "@/lib/notifications/telegram";
import type { MarketSignal } from "@/lib/analysis/types";
import type { MarketSnapshot } from "@/lib/market/types";

function snapshot(bubblePercent: number | null, signal: MarketSignal = "NEUTRAL"): MarketSnapshot {
  const gold = {
    symbol: "GOLD_18K",
    title: "طلای ۱۸",
    price: 26_408_600,
    open: null,
    high: null,
    low: null,
    previousClose: null,
    change: 183_300,
    changePercent: 0.7,
    currency: "IRT",
    unit: "gram",
    unitSize: 1,
    timestamp: null,
    timestampTehran: null,
    timestampJalali: null,
    stale: false,
    quality: []
  };
  return {
    analysisVersion: "snapshot-v1",
    generatedAt: "2026-10-04T13:00:00.000Z",
    generatedAtJalali: "1405/07/12 16:30:00",
    gold18: gold,
    gold24: null,
    usd: { ...gold, symbol: "USD", price: 268_500, changePercent: 0.22 },
    eur: null,
    aed: null,
    gbp: null,
    cad: null,
    chf: null,
    tryRate: null,
    cny: null,
    usdt: null,
    btc: null,
    eth: null,
    ounce: { ...gold, symbol: "XAU", price: 4140.19, changePercent: -0.08 },
    marketMesghal: null,
    theoreticalMesghal: null,
    meltedGoldTransfer: null,
    meltedGoldWholesale: null,
    meltedGoldCash: null,
    sourceBubble: null,
    coins: {},
    bubbleAnalysis:
      bubblePercent === null
        ? null
        : {
            marketPrice: 114_397_000,
            theoreticalPrice: 116_330_700,
            theoreticalCalculated: null,
            theoreticalProvider: null,
            amount: -1_933_700,
            percent: bubblePercent,
            marketSource: "GOLD_MELTED_TRANSFER",
            theoreticalSource: "PROVIDER_GOLD_17",
            theoreticalDifferencePercent: null,
            sourceBubbleAmount: null,
            warnings: []
          },
    opportunity: {
      score: 67,
      confidence: 85,
      signal,
      bubbleScore: null,
      momentumScore: null,
      bubblePercent,
      reasons: [],
      warnings: []
    },
    health: { hasStaleData: false, warnings: [], confidence: 85 }
  };
}

// 2026-10-04 08:00 Tehran (before the 9:00 daily hour)
const MORNING = new Date("2026-10-04T04:30:00.000Z");
// 2026-10-04 10:00 Tehran
const LATER = new Date("2026-10-04T06:30:00.000Z");
const opts = (now: Date) => ({ now, deadband: 0.5, dailyHour: 9 });

const baseState: NotifyState = {
  bubbleSign: "NEGATIVE",
  action: "HOLD",
  signal: "NEUTRAL",
  lastDailyDate: "2026-10-04",
  updatedAt: MORNING.toISOString()
};

describe("notification events", () => {
  it("records state on first run without alerting", () => {
    const { events, next } = detectEvents(null, snapshot(-1.6, "BUY"), opts(MORNING));
    expect(events).toEqual([]);
    expect(next.bubbleSign).toBe("NEGATIVE");
    expect(next.action).toBe("BUY");
  });

  it("alerts when the bubble turns positive", () => {
    const { events } = detectEvents(baseState, snapshot(1.2), opts(LATER));
    expect(events).toContainEqual({ type: "BUBBLE_SIGN", sign: "POSITIVE", previous: "NEGATIVE" });
  });

  it("ignores small moves inside the dead-band", () => {
    expect(bubbleSignFor(0.3, 0.5, "NEGATIVE")).toBe("NEGATIVE");
    expect(bubbleSignFor(-0.49, 0.5, "POSITIVE")).toBe("POSITIVE");
    const { events } = detectEvents(baseState, snapshot(0.2), opts(LATER));
    expect(events.filter((event) => event.type === "BUBBLE_SIGN")).toEqual([]);
  });

  it("alerts when the action changes and not when only the strength changes", () => {
    const toBuy = detectEvents(baseState, snapshot(-1.6, "BUY"), opts(LATER));
    expect(toBuy.events).toContainEqual({
      type: "SIGNAL",
      action: "BUY",
      signal: "BUY",
      previous: "HOLD"
    });

    const stronger = detectEvents(toBuy.next, snapshot(-1.6, "STRONG_BUY"), opts(LATER));
    expect(stronger.events.filter((event) => event.type === "SIGNAL")).toEqual([]);
  });

  it("treats WAIT as 'do nothing' but ignores DATA_UNAVAILABLE", () => {
    const buyState = { ...baseState, action: "BUY" as const };
    expect(detectEvents(buyState, snapshot(-1.6, "WAIT"), opts(LATER)).events).toContainEqual(
      expect.objectContaining({ type: "SIGNAL", action: "HOLD" })
    );
    const glitch = detectEvents(buyState, snapshot(-1.6, "DATA_UNAVAILABLE"), opts(LATER));
    expect(glitch.events.filter((event) => event.type === "SIGNAL")).toEqual([]);
    expect(glitch.next.action).toBe("BUY");
  });

  it("sends the daily report once per Tehran day after the configured hour", () => {
    const yesterday = { ...baseState, lastDailyDate: "2026-10-03" };
    expect(detectEvents(yesterday, snapshot(-1.6), opts(MORNING)).events).toEqual([]);

    const first = detectEvents(yesterday, snapshot(-1.6), opts(LATER));
    expect(first.events).toContainEqual({ type: "DAILY", date: "2026-10-04" });
    expect(detectEvents(first.next, snapshot(-1.6), opts(LATER)).events).toEqual([]);
  });

  it("daily job ignores the hour but still sends only once per day", () => {
    const yesterday = { ...baseState, lastDailyDate: "2026-10-03" };
    const early = detectEvents(yesterday, snapshot(-1.6), {
      ...opts(MORNING),
      ignoreDailyHour: true
    });
    expect(early.events).toContainEqual({ type: "DAILY", date: "2026-10-04" });
    expect(
      detectEvents(early.next, snapshot(-1.6), { ...opts(LATER), ignoreDailyHour: true }).events
    ).toEqual([]);
  });

  it("uses Tehran time for the day boundary", () => {
    // 21:00 UTC on Oct 3 is already Oct 4, 00:30 in Tehran
    expect(tehranClock(new Date("2026-10-03T21:00:00.000Z"))).toEqual({
      date: "2026-10-04",
      hour: 0
    });
  });

  it("builds a daily message with gold and dollar prices", () => {
    const message = buildMessage(
      { type: "DAILY", date: "2026-10-04" },
      snapshot(-1.6, "BUY"),
      LATER
    );
    expect(message.body).toContain("طلای ۱۸ عیار: 26,408,600 تومان");
    expect(message.body).toContain("دلار آزاد: 268,500 تومان");
    expect(message.body).toContain("الان زمان خرید است");
  });
});


describe("telegram subscriber helpers", () => {
  it("parses supported bot commands including payloads and bot-qualified commands", () => {
    expect(parseTelegramCommand("/start")).toBe("start");
    expect(parseTelegramCommand("/start campaign_1")).toBe("start");
    expect(parseTelegramCommand("/start@didban_tala_bot")).toBe("start");
    expect(parseTelegramCommand("/stop")).toBe("stop");
    expect(parseTelegramCommand("/unsubscribe")).toBe("stop");
    expect(parseTelegramCommand("/status")).toBe("status");
    expect(parseTelegramCommand("/price")).toBe("price");
    expect(parseTelegramCommand("/price@didban_tala_bot")).toBe("price");
    expect(parseTelegramCommand("/market")).toBe("price");
    expect(parseTelegramCommand("/help")).toBe("help");
    expect(parseTelegramCommand("سلام")).toBe("unknown");
  });


  it("builds the on-demand /price response with gold, dollar and melted-gold bubble", () => {
    const text = buildMarketStatusText(snapshot(-1.6, "BUY"));
    expect(text).toContain("طلای ۱۸ عیار: 26,408,600 تومان");
    expect(text).toContain("0.70٪");
    expect(text).toContain("دلار آزاد: 268,500 تومان");
    expect(text).toContain("0.22٪");
    expect(text).toContain("حباب آبشده:");
    expect(text).toContain("1,933,700 تومان");
    expect(text).toContain("1.60٪");
    expect(text).toContain("1405/07/12 16:30:00");
  });

  it("merges static and dynamic Telegram recipients without duplicates", () => {
    expect(
      mergeTelegramRecipients(
        ["123", "@admin_channel", "123"],
        ["456", "123", " 789 ", ""]
      )
    ).toEqual(["123", "@admin_channel", "456", "789"]);
  });
});
