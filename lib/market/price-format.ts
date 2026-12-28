import type { MarketAsset } from "@/lib/market/types";

/** The feed quotes the ounce, Bitcoin and Ether in dollars and everything else in toman. */
export function priceFormat(asset: MarketAsset | null | undefined) {
  return asset?.currency === "USD"
    ? { unit: "دلار", decimals: 2 }
    : { unit: "تومان", decimals: 0 };
}
