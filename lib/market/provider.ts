import { buildBubbleAnalysis, selectBubbleMarketSource } from "@/lib/analysis/bubble";
import { calculateConfidence, calculateTimestampSkewMinutes } from "@/lib/analysis/confidence";
import { buildOpportunityResult } from "@/lib/analysis/score";
import { normalizeMarketItem } from "@/lib/market/normalize";
import { MarketPayloadSchema, RawMarketItemSchema, type RawMarketItem } from "@/lib/market/schema";
import { MARKET_SYMBOLS, REQUIRED_SYMBOLS } from "@/lib/market/symbols";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

export const MARKET_ENDPOINT =
  "https://raw.githubusercontent.com/iran-market/iran-market.github.io/main/data/latest-toman.json";

export const MARKET_REVALIDATE_SECONDS = 1800;

export function buildSymbolMap(categories: Record<string, unknown[]>): Map<string, RawMarketItem> {
  const wanted = new Set<string>(REQUIRED_SYMBOLS);
  const result = new Map<string, RawMarketItem>();

  for (const items of Object.values(categories)) {
    for (const candidate of items) {
      if (!candidate || typeof candidate !== "object") continue;
      const possibleSymbol = (candidate as { symbol?: unknown }).symbol;
      if (typeof possibleSymbol !== "string" || !wanted.has(possibleSymbol)) continue;

      const parsed = RawMarketItemSchema.safeParse(candidate);
      if (parsed.success) result.set(parsed.data.symbol, parsed.data);
    }
  }

  return result;
}

export function lookupSymbol(map: Map<string, RawMarketItem>, symbol: string): MarketAsset | null {
  const item = map.get(symbol);
  return item ? normalizeMarketItem(item) : null;
}

function uniqueAssets(assets: Array<MarketAsset | null>) {
  const seen = new Set<string>();
  return assets.filter((asset): asset is MarketAsset => {
    if (!asset || seen.has(asset.symbol)) return false;
    seen.add(asset.symbol);
    return true;
  });
}

function sourceAssetForBubble(
  source: "GOLD_MELTED_TRANSFER" | "GOLD_MESGHAL_IRR" | "GOLD_FUTURES",
  assets: {
    transfer: MarketAsset | null;
    mesghal: MarketAsset | null;
    futures: MarketAsset | null;
  }
) {
  if (source === "GOLD_MELTED_TRANSFER") return assets.transfer;
  if (source === "GOLD_MESGHAL_IRR") return assets.mesghal;
  return assets.futures;
}

function collectQualityWarnings(assets: Array<MarketAsset | null>) {
  const warnings: string[] = [];
  for (const asset of assets) {
    if (!asset) continue;
    for (const flag of asset.quality) {
      if (flag === "stale") warnings.push(`«${asset.title}»: داده قدیمی`);
      else if (flag === "spike") warnings.push(`«${asset.title}»: نوسان غیرعادی در داده`);
      else if (flag === "ohlc_inconsistent") warnings.push(`«${asset.title}»: ناسازگاری داده‌های روزانه`);
      else warnings.push(`«${asset.title}»: پرچم کیفیت ${flag}`);
    }
  }
  return warnings;
}

export async function getMarketSnapshot(options: { fresh?: boolean } = {}): Promise<MarketSnapshot> {
  const response = await fetch(
    MARKET_ENDPOINT,
    options.fresh
      ? { headers: { Accept: "application/json" }, cache: "no-store" }
      : { headers: { Accept: "application/json" }, next: { revalidate: MARKET_REVALIDATE_SECONDS } }
  );

  if (!response.ok) {
    throw new Error(`Market upstream failed with status ${response.status}`);
  }

  const json: unknown = await response.json();
  const payload = MarketPayloadSchema.safeParse(json);
  if (!payload.success) {
    throw new Error("Market upstream payload shape is invalid");
  }

  const map = buildSymbolMap(payload.data.data.categories);
  const get = (symbol: string) => lookupSymbol(map, symbol);

  const gold18 = get(MARKET_SYMBOLS.GOLD_18);
  const gold24 = get(MARKET_SYMBOLS.GOLD_24);
  const usd = get(MARKET_SYMBOLS.USD_FREE);
  const eur = get(MARKET_SYMBOLS.EUR_FREE);
  const aed = get(MARKET_SYMBOLS.AED_FREE);
  const gbp = get(MARKET_SYMBOLS.GBP_FREE);
  const cad = get(MARKET_SYMBOLS.CAD_FREE);
  const chf = get(MARKET_SYMBOLS.CHF_FREE);
  const tryRate = get(MARKET_SYMBOLS.TRY_FREE);
  const cny = get(MARKET_SYMBOLS.CNY_FREE);
  const usdt = get(MARKET_SYMBOLS.USDT_IRT);
  const btc = get(MARKET_SYMBOLS.BTC_USD);
  const eth = get(MARKET_SYMBOLS.ETH_USD);
  const ounce = get(MARKET_SYMBOLS.XAU_USD);
  const marketMesghal = get(MARKET_SYMBOLS.GOLD_MESGHAL);
  const theoreticalMesghal = get(MARKET_SYMBOLS.THEORETICAL_MESGHAL);
  const meltedGoldTransfer = get(MARKET_SYMBOLS.MELTED_GOLD_TRANSFER);
  const meltedGoldWholesale = get(MARKET_SYMBOLS.MELTED_GOLD_WHOLESALE);
  const meltedGoldCash = get(MARKET_SYMBOLS.MELTED_GOLD_CASH);
  const sourceBubble = get(MARKET_SYMBOLS.RAW_MELTED_BUBBLE);

  const coins = {
    emami: get(MARKET_SYMBOLS.COIN_EMAMI),
    emamiBubble: get(MARKET_SYMBOLS.COIN_EMAMI_BUBBLE),
    bahar: get(MARKET_SYMBOLS.COIN_BAHAR),
    baharBubble: get(MARKET_SYMBOLS.COIN_BAHAR_BUBBLE),
    half: get(MARKET_SYMBOLS.COIN_HALF),
    halfBubble: get(MARKET_SYMBOLS.COIN_HALF_BUBBLE),
    quarter: get(MARKET_SYMBOLS.COIN_QUARTER),
    quarterBubble: get(MARKET_SYMBOLS.COIN_QUARTER_BUBBLE),
    gerami: get(MARKET_SYMBOLS.COIN_GERAMI),
    geramiBubble: get(MARKET_SYMBOLS.COIN_GERAMI_BUBBLE)
  };

  const bubbleAnalysis = buildBubbleAnalysis({
    transfer: meltedGoldTransfer,
    mesghal: marketMesghal,
    futures: meltedGoldCash,
    theoreticalMesghal,
    ounce,
    usd,
    sourceBubble
  });

  const selectedMarket = selectBubbleMarketSource({
    transfer: meltedGoldTransfer,
    mesghal: marketMesghal,
    futures: meltedGoldCash
  });

  const selectedMarketAsset = bubbleAnalysis
    ? sourceAssetForBubble(bubbleAnalysis.marketSource, {
        transfer: meltedGoldTransfer,
        mesghal: marketMesghal,
        futures: meltedGoldCash
      })
    : selectedMarket?.asset ?? null;

  // Confidence is evaluated per logical input. Keep null placeholders so missing
  // critical inputs are penalized instead of disappearing during filtering.
  const confidenceAssets: Array<MarketAsset | null> = [
    selectedMarketAsset,
    gold18,
    usd,
    ounce
  ];
  if (bubbleAnalysis?.theoreticalSource === "PROVIDER_GOLD_17") {
    confidenceAssets.push(theoreticalMesghal);
  }

  const timestampAssets = uniqueAssets(confidenceAssets);
  const timestampSkewMinutes = calculateTimestampSkewMinutes(
    timestampAssets.map((asset) => asset.timestamp)
  );

  const confidenceResult = calculateConfidence({
    assets: confidenceAssets,
    theoreticalDifferencePercent: bubbleAnalysis?.theoreticalDifferencePercent ?? null,
    timestampSkewMinutes
  });

  const opportunity = buildOpportunityResult({
    bubblePercent: bubbleAnalysis?.percent ?? null,
    gold18,
    usd,
    ounce,
    confidence: confidenceResult.confidence,
    confidenceWarnings: confidenceResult.warnings,
    chosenMarketStale: selectedMarketAsset?.stale ?? true
  });

  const allConsumedAssets = uniqueAssets([
    gold18,
    gold24,
    usd,
    eur,
    aed,
    gbp,
    cad,
    chf,
    tryRate,
    cny,
    usdt,
    btc,
    eth,
    ounce,
    marketMesghal,
    theoreticalMesghal,
    meltedGoldTransfer,
    meltedGoldWholesale,
    meltedGoldCash,
    sourceBubble,
    coins.emami,
    coins.emamiBubble,
    coins.bahar,
    coins.baharBubble,
    coins.half,
    coins.halfBubble,
    coins.quarter,
    coins.quarterBubble,
    coins.gerami,
    coins.geramiBubble
  ]);

  const missingCritical: string[] = [];
  if (!gold18?.price) missingCritical.push("طلای ۱۸ عیار در دسترس نیست.");
  if (!selectedMarketAsset?.price) missingCritical.push("قیمت معتبر آبشده/مثقال در دسترس نیست.");
  if (!theoreticalMesghal?.price && (!usd?.price || !ounce?.price)) {
    missingCritical.push("داده کافی برای ارزش تئوریک وجود ندارد.");
  }

  const warnings = [
    ...missingCritical,
    ...(bubbleAnalysis?.warnings ?? []),
    ...confidenceResult.warnings,
    ...collectQualityWarnings(allConsumedAssets)
  ];

  return {
    analysisVersion: "snapshot-v1",
    generatedAt: payload.data.data.generated_at,
    generatedAtJalali: payload.data.data.generated_at_jalali,
    gold18,
    gold24,
    usd,
    eur,
    aed,
    gbp,
    cad,
    chf,
    tryRate,
    cny,
    usdt,
    btc,
    eth,
    ounce,
    marketMesghal,
    theoreticalMesghal,
    meltedGoldTransfer,
    meltedGoldWholesale,
    meltedGoldCash,
    sourceBubble,
    coins,
    bubbleAnalysis,
    opportunity,
    health: {
      hasStaleData: allConsumedAssets.some((asset) => asset.stale),
      warnings: [...new Set(warnings)],
      confidence: confidenceResult.confidence
    }
  };
}
