import { CONVERSION_CATALOG } from "@/lib/conversion/catalog";
import { ASSET_VISUALS } from "@/lib/market/asset-visuals";

/** Arabic letters, Persian digits and half-spaces should never hide a match. */
function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
    .replace(/[\s\u200c]+/g, "");
}

export function searchAssets(query: string) {
  const needle = normalize(query);
  if (!needle) return [...CONVERSION_CATALOG];
  return CONVERSION_CATALOG.filter((item) =>
    [item.id, item.ticker, item.label, item.short, ASSET_VISUALS[item.id].name].some((text) =>
      normalize(text).includes(needle)
    )
  );
}
