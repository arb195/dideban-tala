import type { MarketAsset } from "@/lib/market/types";

function validPrice(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

/** Snapshot-only: never treat a daily high/low as a historical time series. */
export function dailyPricePosition(asset: MarketAsset | null): number | null {
  if (!asset || !validPrice(asset.price) || !validPrice(asset.high) || !validPrice(asset.low)) return null;
  if (asset.high < asset.low || asset.price < asset.low || asset.price > asset.high) return null;
  if (asset.high === asset.low) return 50;
  return ((asset.price - asset.low) / (asset.high - asset.low)) * 100;
}

export function dailyMarketReading(asset: MarketAsset | null): {
  label: string;
  detail: string;
  tone: "positive" | "negative" | "neutral";
} {
  if (!asset || !validPrice(asset.price) || asset.stale || asset.quality.length > 0) {
    return { label: "اطلاعات نیازمند بررسی", detail: "قیمت معتبر و تازه برای جمع‌بندی روزانه موجود نیست.", tone: "neutral" };
  }
  if (asset.changePercent === null || !Number.isFinite(asset.changePercent)) {
    return { label: "تغییر روزانه نامشخص", detail: "درصد تغییر از منبع بازار دریافت نشده است.", tone: "neutral" };
  }
  const position = dailyPricePosition(asset);
  const rangeText = position === null
    ? "موقعیت قیمت در دامنه روز قابل محاسبه نیست."
    : position >= 70 ? "قیمت در بخش بالایی دامنه روز قرار دارد."
    : position <= 30 ? "قیمت در بخش پایینی دامنه روز قرار دارد."
    : "قیمت در بخش میانی دامنه روز قرار دارد.";
  const direction = asset.changePercent > 0 ? "رشد" : asset.changePercent < 0 ? "افت" : "ثبات";
  return {
    label: `${direction} روزانه`,
    detail: `${rangeText} این توصیف فقط بر پایه قیمت و تغییرات همین روز است و پیش‌بینی روند نیست.`,
    tone: asset.changePercent > 0 ? "positive" : asset.changePercent < 0 ? "negative" : "neutral"
  };
}

export function indicativeEurUsdRate(usd: MarketAsset | null, eur: MarketAsset | null): number | null {
  if (!usd || !eur || usd.stale || eur.stale || usd.quality.length || eur.quality.length) return null;
  if (!validPrice(usd.price) || !validPrice(eur.price) || usd.currency !== "IRT" || eur.currency !== "IRT") return null;
  const usdTime = Date.parse(usd.timestamp ?? "");
  const eurTime = Date.parse(eur.timestamp ?? "");
  if (!Number.isFinite(usdTime) || !Number.isFinite(eurTime) || Math.abs(usdTime - eurTime) > 60 * 60 * 1000) return null;
  return eur.price / usd.price;
}

export type CoinPremium = {
  amount: number;
  percent: number;
  theoreticalPrice: number;
};

/** Premium is supplied by the provider. The base is price - premium, not price. */
export function calculateCoinPremium(coin: MarketAsset | null | undefined, bubble: MarketAsset | null | undefined): CoinPremium | null {
  if (!coin || !bubble || coin.stale || bubble.stale || coin.quality.length || bubble.quality.length) return null;
  if (!validPrice(coin.price) || bubble.price === null || !Number.isFinite(bubble.price)) return null;
  if (coin.currency !== "IRT" || bubble.currency !== "IRT") return null;
  const coinTime = Date.parse(coin.timestamp ?? "");
  const bubbleTime = Date.parse(bubble.timestamp ?? "");
  if (!Number.isFinite(coinTime) || !Number.isFinite(bubbleTime) || Math.abs(coinTime - bubbleTime) > 60 * 60 * 1000) return null;
  const theoreticalPrice = coin.price - bubble.price;
  if (!validPrice(theoreticalPrice)) return null;
  return { amount: bubble.price, theoreticalPrice, percent: (bubble.price / theoreticalPrice) * 100 };
}
