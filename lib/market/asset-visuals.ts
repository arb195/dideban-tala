import type { FlagCode } from "@/components/tiles/flags";
import type { ConversionId } from "@/lib/conversion/catalog";

/** Tile colour. Crypto uses each coin's own brand colour, darkened where white text needs it. */
export type Glaze =
  | "zar"
  | "umber"
  | "lapis"
  | "lapis-deep"
  | "turquoise"
  | "copper"
  | "bitcoin"
  | "ether"
  | "tether"
  | "plain";

export type CryptoCode = "btc" | "eth" | "usdt";

/** What the asset looks like: a country's flag, a crypto logo, a gold bar or a gold coin. */
export type Mark =
  | { kind: "flag"; code: FlagCode }
  | { kind: "crypto"; code: CryptoCode }
  | { kind: "ingot"; stamp: string; stack?: boolean; world?: boolean }
  /** `size` keeps the coins in proportion: a quarter is visibly smaller than a full coin. */
  | { kind: "coin"; glyph: string; size: number };

export type TileVisual = { glaze: Glaze; mark: Mark };

export type AssetVisual = TileVisual & {
  name: string;
  /** What one unit of the price buys, e.g. "هر گرم". */
  per: string;
  href: string;
};

const flag = (code: FlagCode): Mark => ({ kind: "flag", code });
const coin = (glyph: string, size: number): Mark => ({ kind: "coin", glyph, size });

export const ASSET_VISUALS: Record<ConversionId, AssetVisual> = {
  IRT: { name: "تومان", per: "", href: "/convert", glaze: "plain", mark: flag("ir") },

  GOLD18: { name: "طلای ۱۸ عیار", per: "هر گرم", href: "/gold", glaze: "zar", mark: { kind: "ingot", stamp: "۱۸", stack: true } },
  GOLD24: { name: "طلای ۲۴ عیار", per: "هر گرم", href: "/gold", glaze: "zar", mark: { kind: "ingot", stamp: "۲۴", stack: true } },
  MESGHAL: { name: "مثقال طلا", per: "هر مثقال", href: "/melted", glaze: "umber", mark: { kind: "ingot", stamp: "م" } },
  OUNCE: { name: "اونس جهانی", per: "هر اونس", href: "/ounce", glaze: "turquoise", mark: { kind: "ingot", stamp: "1 oz", world: true } },

  USD: { name: "دلار آزاد", per: "هر دلار", href: "/currencies/usd", glaze: "lapis", mark: flag("us") },
  EUR: { name: "یورو آزاد", per: "هر یورو", href: "/currencies/eur", glaze: "lapis", mark: flag("eu") },
  AED: { name: "درهم امارات", per: "هر درهم", href: "/currencies/aed", glaze: "lapis-deep", mark: flag("ae") },
  GBP: { name: "پوند انگلیس", per: "هر پوند", href: "/currencies/gbp", glaze: "lapis-deep", mark: flag("gb") },
  TRY: { name: "لیر ترکیه", per: "هر لیر", href: "/currencies/try", glaze: "lapis-deep", mark: flag("tr") },
  CAD: { name: "دلار کانادا", per: "هر دلار کانادا", href: "/currencies/cad", glaze: "lapis-deep", mark: flag("ca") },
  CHF: { name: "فرانک سوئیس", per: "هر فرانک", href: "/currencies/chf", glaze: "lapis-deep", mark: flag("ch") },
  CNY: { name: "یوان چین", per: "هر یوان", href: "/currencies/cny", glaze: "lapis-deep", mark: flag("cn") },

  EMAMI: { name: "سکه امامی", per: "هر قطعه", href: "/coins", glaze: "copper", mark: coin("۱", 1) },
  BAHAR: { name: "بهار آزادی", per: "هر قطعه", href: "/coins/bahar", glaze: "copper", mark: coin("ب", 1) },
  HALF: { name: "نیم‌سکه", per: "هر قطعه", href: "/coins/half", glaze: "copper", mark: coin("½", 0.88) },
  QUARTER: { name: "ربع‌سکه", per: "هر قطعه", href: "/coins/quarter", glaze: "copper", mark: coin("¼", 0.76) },
  GERAMI: { name: "سکه گرمی", per: "هر قطعه", href: "/coins/gerami", glaze: "copper", mark: coin("گ", 0.66) },

  USDT: { name: "تتر", per: "هر تتر", href: "/crypto/usdt", glaze: "tether", mark: { kind: "crypto", code: "usdt" } },
  BTC: { name: "بیت‌کوین", per: "هر بیت‌کوین", href: "/crypto/btc", glaze: "bitcoin", mark: { kind: "crypto", code: "btc" } },
  ETH: { name: "اتریوم", per: "هر اتریوم", href: "/crypto/eth", glaze: "ether", mark: { kind: "crypto", code: "eth" } }
};

/** Melted gold is a market of several quotes, not one convertible unit. */
export const MELTED_VISUAL: TileVisual = { glaze: "umber", mark: { kind: "ingot", stamp: "۷۰۵" } };

/** Resolves a dynamic route such as /currencies/aed; null for anything not on the list. */
export function assetIdFromPath(path: string): ConversionId | null {
  const match = (Object.keys(ASSET_VISUALS) as ConversionId[]).find(
    (id) => ASSET_VISUALS[id].href === path
  );
  return match ?? null;
}
