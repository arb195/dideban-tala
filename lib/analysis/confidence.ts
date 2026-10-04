import type { ConfidenceInput } from "@/lib/analysis/types";
import { clamp } from "@/lib/utils";

export function parseTimestamp(assetTimestamp: string | null | undefined) {
  if (!assetTimestamp) return null;
  const time = new Date(assetTimestamp).getTime();
  return Number.isFinite(time) ? time : null;
}

export function calculateTimestampSkewMinutes(timestamps: Array<string | null | undefined>) {
  const valid = timestamps.map(parseTimestamp).filter((value): value is number => value !== null);
  if (valid.length < 2) return null;
  return (Math.max(...valid) - Math.min(...valid)) / 60_000;
}

export function calculateConfidence(input: ConfidenceInput) {
  let confidence = 100;
  const warnings: string[] = [];

  for (const asset of input.assets) {
    if (!asset || asset.price === null || !Number.isFinite(asset.price) || asset.price <= 0) {
      confidence -= 50;
      warnings.push("یکی از ورودی‌های موردنیاز تحلیل در دسترس نیست.");
      continue;
    }
    if (asset.stale) {
      confidence -= 40;
      warnings.push(`داده «${asset.title}» قدیمی است.`);
    }
    if (asset.quality.includes("spike")) {
      confidence -= 20;
      warnings.push(`برای «${asset.title}» نوسان غیرعادی در داده گزارش شده است.`);
    }
    if (asset.quality.includes("ohlc_inconsistent")) {
      confidence -= 15;
      warnings.push(`داده‌های روزانه «${asset.title}» ناسازگار است.`);
    }
  }

  if (input.theoreticalDifferencePercent !== null) {
    const difference = Math.abs(input.theoreticalDifferencePercent);
    if (difference > 1) {
      confidence -= 10;
      warnings.push("اختلاف ارزش تئوریک منبع و محاسبه مستقل بیش از ۱٪ است.");
    }
    if (difference > 2) {
      confidence -= 15;
      warnings.push("اختلاف ارزش تئوریک از ۲٪ عبور کرده و نیازمند بررسی است.");
    }
  }

  if (input.timestampSkewMinutes !== null && input.timestampSkewMinutes > 45) {
    confidence -= 15;
    warnings.push("زمان بروزرسانی داده‌های ورودی یکسان نیست.");
  }

  return {
    confidence: clamp(confidence, 0, 100),
    warnings: [...new Set(warnings)]
  };
}
