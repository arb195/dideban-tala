import type { BubbleAnalysis } from "@/lib/analysis/types";
import type { OpportunityResult } from "@/lib/analysis/types";

export type MarketAsset = {
  symbol: string;
  title: string;
  price: number | null;
  open: number | null;
  high: number | null;
  low: number | null;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  currency: string;
  unit: string;
  unitSize: number;
  timestamp: string | null;
  timestampTehran: string | null;
  timestampJalali: string | null;
  stale: boolean;
  quality: string[];
};

export type MarketSnapshot = {
  analysisVersion: "snapshot-v1";
  generatedAt: string;
  generatedAtJalali: string;
  gold18: MarketAsset | null;
  gold24: MarketAsset | null;
  usd: MarketAsset | null;
  eur: MarketAsset | null;
  aed: MarketAsset | null;
  gbp: MarketAsset | null;
  cad: MarketAsset | null;
  chf: MarketAsset | null;
  tryRate: MarketAsset | null;
  cny: MarketAsset | null;
  usdt: MarketAsset | null;
  btc: MarketAsset | null;
  eth: MarketAsset | null;
  ounce: MarketAsset | null;
  marketMesghal: MarketAsset | null;
  theoreticalMesghal: MarketAsset | null;
  meltedGoldTransfer: MarketAsset | null;
  meltedGoldWholesale: MarketAsset | null;
  meltedGoldCash: MarketAsset | null;
  sourceBubble: MarketAsset | null;
  coins: {
    emami?: MarketAsset | null;
    emamiBubble?: MarketAsset | null;
    bahar?: MarketAsset | null;
    baharBubble?: MarketAsset | null;
    half?: MarketAsset | null;
    halfBubble?: MarketAsset | null;
    quarter?: MarketAsset | null;
    quarterBubble?: MarketAsset | null;
    gerami?: MarketAsset | null;
    geramiBubble?: MarketAsset | null;
  };
  bubbleAnalysis: BubbleAnalysis | null;
  opportunity: OpportunityResult | null;
  health: {
    hasStaleData: boolean;
    warnings: string[];
    confidence: number;
  };
};
