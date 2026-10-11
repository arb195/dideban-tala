import type { RawMarketItem } from "@/lib/market/schema";
import type { MarketAsset } from "@/lib/market/types";

function finiteOrNull(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function normalizeMarketItem(item: RawMarketItem): MarketAsset {
  return {
    symbol: item.symbol,
    title: item.name_fa || item.name_en || item.symbol,
    price: finiteOrNull(item.price),
    open: finiteOrNull(item.open),
    high: finiteOrNull(item.high),
    low: finiteOrNull(item.low),
    previousClose: finiteOrNull(item.prev_close),
    change: finiteOrNull(item.change),
    changePercent: finiteOrNull(item.change_pct),
    currency: item.currency,
    unit: item.unit,
    unitSize: item.unit_size,
    timestamp: item.timestamp,
    timestampTehran: item.timestamp_tehran,
    timestampJalali: item.timestamp_jalali,
    stale: item.stale,
    quality: [...item.quality]
  };
}
