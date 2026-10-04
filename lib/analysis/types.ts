import type { MarketAsset } from "@/lib/market/types";

export type BubbleMarketSource =
  | "GOLD_MELTED_TRANSFER"
  | "GOLD_MESGHAL_IRR"
  | "GOLD_FUTURES";

export type BubbleAnalysis = {
  marketPrice: number;
  theoreticalPrice: number;
  theoreticalCalculated: number | null;
  theoreticalProvider: number | null;
  amount: number;
  percent: number;
  marketSource: BubbleMarketSource;
  theoreticalSource: "PROVIDER_GOLD_17" | "CALCULATED_XAU_USD";
  theoreticalDifferencePercent: number | null;
  sourceBubbleAmount: number | null;
  warnings: string[];
};

export type MarketSignal =
  | "STRONG_BUY"
  | "BUY"
  | "NEUTRAL"
  | "SELL"
  | "STRONG_SELL"
  | "WAIT"
  | "DATA_UNAVAILABLE";

export type OpportunityResult = {
  score: number | null;
  confidence: number;
  signal: MarketSignal;
  bubbleScore: number | null;
  momentumScore: number | null;
  bubblePercent: number | null;
  reasons: string[];
  warnings: string[];
};

export type ConfidenceInput = {
  assets: Array<MarketAsset | null>;
  theoreticalDifferencePercent: number | null;
  timestampSkewMinutes: number | null;
};

export type BubbleZone =
  | "VERY_NEGATIVE"
  | "NEGATIVE"
  | "NORMAL"
  | "POSITIVE"
  | "VERY_POSITIVE";

export type FutureAlertRule =
  | { type: "GOLD18_ABOVE"; threshold: number }
  | { type: "GOLD18_BELOW"; threshold: number }
  | { type: "USD_ABOVE"; threshold: number }
  | { type: "BUBBLE_BELOW"; threshold: number }
  | { type: "BUBBLE_ABOVE"; threshold: number }
  | { type: "OPPORTUNITY_ABOVE"; threshold: number }
  | { type: "SIGNAL_CHANGED"; from: MarketSignal; to: MarketSignal };
