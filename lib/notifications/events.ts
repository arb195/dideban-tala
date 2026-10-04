import { signalToAction, type MarketAction } from "@/lib/analysis/action";
import type { MarketSignal } from "@/lib/analysis/types";
import type { MarketSnapshot } from "@/lib/market/types";

export type BubbleSign = "NEGATIVE" | "POSITIVE";

/** What the last check saw — used to fire notifications only on changes. */
export type NotifyState = {
  bubbleSign: BubbleSign | null;
  action: MarketAction | null;
  signal: MarketSignal | null;
  lastDailyDate: string | null;
  updatedAt: string;
};

export type NotifyEvent =
  | { type: "BUBBLE_SIGN"; sign: BubbleSign; previous: BubbleSign | null }
  | { type: "SIGNAL"; action: MarketAction; signal: MarketSignal; previous: MarketAction | null }
  | { type: "DAILY"; date: string }
  | { type: "TEST" };

export function tehranClock(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23"
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
}

/**
 * Bubble sign with a dead-band: tiny moves around zero do not flip the sign,
 * so we don't spam notifications when the bubble hovers near 0%.
 */
export function bubbleSignFor(
  percent: number | null | undefined,
  deadband: number,
  previous: BubbleSign | null
) {
  if (percent === null || percent === undefined || !Number.isFinite(percent)) return previous;
  if (percent <= -deadband) return "NEGATIVE";
  if (percent >= deadband) return "POSITIVE";
  return previous;
}

export function detectEvents(
  previous: NotifyState | null,
  snapshot: MarketSnapshot,
  options: { now: Date; deadband: number; dailyHour: number; ignoreDailyHour?: boolean }
): { events: NotifyEvent[]; next: NotifyState } {
  const events: NotifyEvent[] = [];
  const firstRun = previous === null;

  // 1) Bubble turned negative / positive
  const prevSign = previous?.bubbleSign ?? null;
  const sign = bubbleSignFor(snapshot.bubbleAnalysis?.percent, options.deadband, prevSign);
  if (!firstRun && sign && sign !== prevSign) {
    events.push({ type: "BUBBLE_SIGN", sign, previous: prevSign });
  }

  // 2) Buy / sell / hold signal changed (ignore "no data" so glitches don't alert)
  const signal = snapshot.opportunity?.signal ?? null;
  let action = previous?.action ?? null;
  let storedSignal = previous?.signal ?? null;
  if (signal && signal !== "DATA_UNAVAILABLE") {
    const nextAction = signalToAction(signal);
    if (!firstRun && nextAction !== action) {
      events.push({ type: "SIGNAL", action: nextAction, signal, previous: action });
    }
    action = nextAction;
    storedSignal = signal;
  }

  // 3) Daily price report, once per Tehran day (after the configured hour unless ignoreDailyHour)
  const clock = tehranClock(options.now);
  let lastDailyDate = previous?.lastDailyDate ?? null;
  if (
    lastDailyDate !== clock.date &&
    (options.ignoreDailyHour || clock.hour >= options.dailyHour)
  ) {
    events.push({ type: "DAILY", date: clock.date });
    lastDailyDate = clock.date;
  }

  return {
    events,
    next: {
      bubbleSign: sign,
      action,
      signal: storedSignal,
      lastDailyDate,
      updatedAt: options.now.toISOString()
    }
  };
}
