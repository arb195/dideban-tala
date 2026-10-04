import type { MarketAsset } from "@/lib/market/types";
import type { BubbleAnalysis, BubbleMarketSource } from "@/lib/analysis/types";

export const MESGHAL_CONVERSION_FACTOR = 9.5742;

export function calculateTheoreticalMesghal(ounceUsd: number, usdToman: number) {
  if (!Number.isFinite(ounceUsd) || !Number.isFinite(usdToman)) return null;
  if (ounceUsd <= 0 || usdToman <= 0) return null;
  const result = (ounceUsd * usdToman) / MESGHAL_CONVERSION_FACTOR;
  return Number.isFinite(result) ? result : null;
}

export function calculateBubbleAmount(marketPrice: number, theoreticalPrice: number) {
  if (!Number.isFinite(marketPrice) || !Number.isFinite(theoreticalPrice)) return null;
  return marketPrice - theoreticalPrice;
}

export function calculateBubblePercent(marketPrice: number, theoreticalPrice: number) {
  if (!Number.isFinite(marketPrice) || !Number.isFinite(theoreticalPrice)) return null;
  if (theoreticalPrice <= 0) return null;
  const result = ((marketPrice - theoreticalPrice) / theoreticalPrice) * 100;
  return Number.isFinite(result) ? result : null;
}

function hasValidPrice(asset: MarketAsset | null): asset is MarketAsset {
  return Boolean(asset && typeof asset.price === "number" && Number.isFinite(asset.price) && asset.price > 0);
}

export function selectBubbleMarketSource(input: {
  transfer: MarketAsset | null;
  mesghal: MarketAsset | null;
  futures: MarketAsset | null;
}): { asset: MarketAsset; source: BubbleMarketSource } | null {
  const ordered: Array<{ asset: MarketAsset | null; source: BubbleMarketSource }> = [
    { asset: input.transfer, source: "GOLD_MELTED_TRANSFER" },
    { asset: input.mesghal, source: "GOLD_MESGHAL_IRR" },
    { asset: input.futures, source: "GOLD_FUTURES" }
  ];

  const fresh = ordered.find(({ asset }) => hasValidPrice(asset) && !asset.stale);
  if (fresh?.asset) return { asset: fresh.asset, source: fresh.source };

  const staleFallback = ordered.find(({ asset }) => hasValidPrice(asset));
  if (staleFallback?.asset) return { asset: staleFallback.asset, source: staleFallback.source };

  return null;
}

export function buildBubbleAnalysis(input: {
  transfer: MarketAsset | null;
  mesghal: MarketAsset | null;
  futures: MarketAsset | null;
  theoreticalMesghal: MarketAsset | null;
  ounce: MarketAsset | null;
  usd: MarketAsset | null;
  sourceBubble: MarketAsset | null;
}): BubbleAnalysis | null {
  const selectedMarket = selectBubbleMarketSource(input);
  if (!selectedMarket?.asset.price) return null;

  const calculatedTheoretical =
    input.ounce?.price && input.usd?.price
      ? calculateTheoreticalMesghal(input.ounce.price, input.usd.price)
      : null;

  const providerTheoretical =
    input.theoreticalMesghal?.price && input.theoreticalMesghal.price > 0
      ? input.theoreticalMesghal.price
      : null;

  const providerUsable = Boolean(
    providerTheoretical && input.theoreticalMesghal && !input.theoreticalMesghal.stale
  );

  const theoreticalReference = providerUsable ? providerTheoretical : calculatedTheoretical;
  if (!theoreticalReference || theoreticalReference <= 0) return null;

  const amount = calculateBubbleAmount(selectedMarket.asset.price, theoreticalReference);
  const percent = calculateBubblePercent(selectedMarket.asset.price, theoreticalReference);
  if (amount === null || percent === null) return null;

  const theoreticalDifferencePercent =
    providerTheoretical && calculatedTheoretical && calculatedTheoretical > 0
      ? ((providerTheoretical - calculatedTheoretical) / calculatedTheoretical) * 100
      : null;

  const warnings: string[] = [];
  if (selectedMarket.asset.stale) warnings.push("قیمت بازار انتخاب‌شده قدیمی است.");
  if (!providerUsable && providerTheoretical) {
    warnings.push("ارزش تئوریک منبع قدیمی بود و از محاسبه مستقل استفاده شد.");
  }
  if (theoreticalDifferencePercent !== null) {
    const difference = Math.abs(theoreticalDifferencePercent);
    if (difference > 2) warnings.push("اختلاف دو برآورد ارزش تئوریک بیش از ۲٪ است.");
    else if (difference > 1) warnings.push("اختلاف دو برآورد ارزش تئوریک بیش از ۱٪ است.");
    else if (difference >= 0.5) warnings.push("بین دو برآورد ارزش تئوریک اختلاف جزئی وجود دارد.");
  }

  return {
    marketPrice: selectedMarket.asset.price,
    theoreticalPrice: theoreticalReference,
    theoreticalCalculated: calculatedTheoretical,
    theoreticalProvider: providerTheoretical,
    amount,
    percent,
    marketSource: selectedMarket.source,
    theoreticalSource: providerUsable ? "PROVIDER_GOLD_17" : "CALCULATED_XAU_USD",
    theoreticalDifferencePercent,
    sourceBubbleAmount:
      typeof input.sourceBubble?.price === "number" && Number.isFinite(input.sourceBubble.price)
        ? input.sourceBubble.price
        : null,
    warnings
  };
}
