import type { BubbleZone, MarketSignal, OpportunityResult } from "@/lib/analysis/types";
import type { MarketAsset } from "@/lib/market/types";
import { clamp } from "@/lib/utils";
import { calculateMomentum, calculateMomentumScore } from "@/lib/analysis/momentum";

export const BUBBLE_ZONES = {
  VERY_NEGATIVE_MAX: -3,
  NEGATIVE_MAX: -1.5,
  NORMAL_MAX: 1.5,
  POSITIVE_MAX: 3
} as const;

export const SIGNAL_LABELS: Record<MarketSignal, string> = {
  STRONG_BUY: "فرصت خرید قوی",
  BUY: "محدوده خرید",
  NEUTRAL: "خنثی",
  SELL: "محدوده فروش",
  STRONG_SELL: "ریسک بالای خرید",
  WAIT: "صبر / بررسی بیشتر",
  DATA_UNAVAILABLE: "داده کافی نیست"
};

export const BUBBLE_ZONE_LABELS: Record<BubbleZone, string> = {
  VERY_NEGATIVE: "حباب منفی شدید",
  NEGATIVE: "حباب منفی",
  NORMAL: "محدوده متعادل",
  POSITIVE: "حباب مثبت",
  VERY_POSITIVE: "حباب مثبت شدید"
};

export function calculateBubbleScore(bubblePercent: number | null) {
  if (bubblePercent === null || !Number.isFinite(bubblePercent)) return null;
  return clamp(50 - bubblePercent * 12.5, 0, 100);
}

export function calculateOpportunityScore(
  bubbleScore: number | null,
  momentumScore: number | null
) {
  if (bubbleScore === null || momentumScore === null) return null;
  return bubbleScore * 0.75 + momentumScore * 0.25;
}

export function classifySignal(score: number | null): MarketSignal {
  if (score === null || !Number.isFinite(score)) return "DATA_UNAVAILABLE";
  if (score >= 80) return "STRONG_BUY";
  if (score >= 65) return "BUY";
  if (score >= 45) return "NEUTRAL";
  if (score >= 30) return "SELL";
  return "STRONG_SELL";
}

export function classifyBubble(percent: number): BubbleZone {
  if (percent <= BUBBLE_ZONES.VERY_NEGATIVE_MAX) return "VERY_NEGATIVE";
  if (percent <= BUBBLE_ZONES.NEGATIVE_MAX) return "NEGATIVE";
  if (percent < BUBBLE_ZONES.NORMAL_MAX) return "NORMAL";
  if (percent < BUBBLE_ZONES.POSITIVE_MAX) return "POSITIVE";
  return "VERY_POSITIVE";
}

function momentumReason(label: string, value: number | null) {
  if (value === null) return null;
  if (value > 0.15) return `${label} مومنتوم روزانه مثبت دارد.`;
  if (value < -0.15) return `${label} مومنتوم روزانه منفی دارد.`;
  return `${label} در حرکت روزانه تقریباً خنثی است.`;
}

export function buildOpportunityResult(input: {
  bubblePercent: number | null;
  gold18: MarketAsset | null;
  usd: MarketAsset | null;
  ounce: MarketAsset | null;
  confidence: number;
  confidenceWarnings: string[];
  chosenMarketStale: boolean;
}): OpportunityResult {
  const bubbleScore = calculateBubbleScore(input.bubblePercent);
  const momentumPercent = calculateMomentum(
    input.gold18?.changePercent ?? null,
    input.usd?.changePercent ?? null,
    input.ounce?.changePercent ?? null
  );
  const momentumScore = calculateMomentumScore(momentumPercent);
  const rawScore = calculateOpportunityScore(bubbleScore, momentumScore);

  const requiredMissing =
    input.bubblePercent === null ||
    !input.gold18 ||
    input.gold18.price === null ||
    !input.usd ||
    input.usd.price === null ||
    !input.ounce ||
    input.ounce.price === null ||
    momentumScore === null;

  let signal = classifySignal(rawScore);
  const warnings = [...input.confidenceWarnings];

  if (requiredMissing) {
    signal = "DATA_UNAVAILABLE";
    warnings.push("داده کافی برای امتیازدهی کامل وجود ندارد.");
  } else if (input.chosenMarketStale) {
    signal = "WAIT";
    warnings.push("داده بازار برای تحلیل قابل اتکا نیست.");
  } else if (input.confidence < 60) {
    signal = "WAIT";
    warnings.push("اطمینان داده کمتر از حد لازم برای برچسب خرید/فروش است.");
  }

  const reasons: string[] = [];
  if (input.bubblePercent !== null) {
    const abs = Math.abs(input.bubblePercent).toFixed(1);
    if (input.bubblePercent < 0) {
      reasons.push(`حباب آبشده حدود ${abs}٪ منفی است.`);
      reasons.push("قیمت بازار پایین‌تر از ارزش تئوریک قرار دارد.");
    } else if (input.bubblePercent > 0) {
      reasons.push(`حباب آبشده حدود ${abs}٪ مثبت است.`);
      reasons.push("قیمت بازار بالاتر از ارزش تئوریک قرار دارد.");
    } else {
      reasons.push("حباب آبشده نزدیک به صفر است.");
    }
  }

  const goldReason = momentumReason("طلای ۱۸ عیار", input.gold18?.changePercent ?? null);
  const usdReason = momentumReason("دلار", input.usd?.changePercent ?? null);
  const ounceReason = momentumReason("اونس جهانی", input.ounce?.changePercent ?? null);
  for (const reason of [goldReason, usdReason, ounceReason]) {
    if (reason && reasons.length < 4) reasons.push(reason);
  }

  return {
    score: rawScore,
    confidence: input.confidence,
    signal,
    bubbleScore,
    momentumScore,
    bubblePercent: input.bubblePercent,
    reasons,
    warnings: [...new Set(warnings)]
  };
}
