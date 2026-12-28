import type { ConversionId } from "@/lib/conversion/catalog";

/** One glaze per kind of asset, so colour tells gold, currency, coin and crypto apart. */
export type Glaze =
  | "zar"
  | "umber"
  | "lapis"
  | "lapis-deep"
  | "turquoise"
  | "copper"
  | "plum"
  | "plain";

/** Line engraving behind the glyph. Every currency gets its own rosette, like a banknote. */
export type Motif =
  | { kind: "star" }
  | { kind: "rosette"; petals: number; waist: number }
  | { kind: "coin"; rays: number }
  | { kind: "globe" }
  | { kind: "facet"; sides: number; turns: number };

export type TileVisual = { glaze: Glaze; motif: Motif; glyph: string };

export type AssetVisual = TileVisual & {
  name: string;
  /** What one unit of the price buys, e.g. "هر گرم". */
  per: string;
  href: string;
};

const rosette = (petals: number, waist: number): Motif => ({ kind: "rosette", petals, waist });

export const ASSET_VISUALS: Record<ConversionId, AssetVisual> = {
  IRT: { name: "تومان", per: "", href: "/convert", glaze: "plain", motif: rosette(12, 40), glyph: "ت" },

  GOLD18: { name: "طلای ۱۸ عیار", per: "هر گرم", href: "/gold", glaze: "zar", motif: { kind: "star" }, glyph: "۱۸" },
  GOLD24: { name: "طلای ۲۴ عیار", per: "هر گرم", href: "/gold", glaze: "zar", motif: { kind: "star" }, glyph: "۲۴" },
  MESGHAL: { name: "مثقال طلا", per: "هر مثقال", href: "/melted", glaze: "umber", motif: { kind: "star" }, glyph: "م" },
  OUNCE: { name: "اونس جهانی", per: "هر اونس", href: "/ounce", glaze: "turquoise", motif: { kind: "globe" }, glyph: "oz" },

  USD: { name: "دلار آزاد", per: "هر دلار", href: "/currencies/usd", glaze: "lapis", motif: rosette(18, 34), glyph: "$" },
  EUR: { name: "یورو آزاد", per: "هر یورو", href: "/currencies/eur", glaze: "lapis", motif: rosette(12, 48), glyph: "€" },
  AED: { name: "درهم امارات", per: "هر درهم", href: "/currencies/aed", glaze: "lapis-deep", motif: rosette(8, 38), glyph: "د" },
  GBP: { name: "پوند انگلیس", per: "هر پوند", href: "/currencies/gbp", glaze: "lapis-deep", motif: rosette(15, 30), glyph: "£" },
  TRY: { name: "لیر ترکیه", per: "هر لیر", href: "/currencies/try", glaze: "lapis-deep", motif: rosette(10, 52), glyph: "₺" },
  CAD: { name: "دلار کانادا", per: "هر دلار کانادا", href: "/currencies/cad", glaze: "lapis-deep", motif: rosette(11, 34), glyph: "C$" },
  CHF: { name: "فرانک سوئیس", per: "هر فرانک", href: "/currencies/chf", glaze: "lapis-deep", motif: rosette(6, 44), glyph: "Fr" },
  CNY: { name: "یوان چین", per: "هر یوان", href: "/currencies/cny", glaze: "lapis-deep", motif: rosette(20, 42), glyph: "¥" },

  EMAMI: { name: "سکه امامی", per: "هر قطعه", href: "/coins", glaze: "copper", motif: { kind: "coin", rays: 32 }, glyph: "۱" },
  BAHAR: { name: "بهار آزادی", per: "هر قطعه", href: "/coins/bahar", glaze: "copper", motif: { kind: "coin", rays: 24 }, glyph: "ب" },
  HALF: { name: "نیم‌سکه", per: "هر قطعه", href: "/coins/half", glaze: "copper", motif: { kind: "coin", rays: 16 }, glyph: "½" },
  QUARTER: { name: "ربع‌سکه", per: "هر قطعه", href: "/coins/quarter", glaze: "copper", motif: { kind: "coin", rays: 12 }, glyph: "¼" },
  GERAMI: { name: "سکه گرمی", per: "هر قطعه", href: "/coins/gerami", glaze: "copper", motif: { kind: "coin", rays: 8 }, glyph: "گ" },

  USDT: { name: "تتر", per: "هر تتر", href: "/crypto/usdt", glaze: "plum", motif: { kind: "facet", sides: 4, turns: 6 }, glyph: "₮" },
  BTC: { name: "بیت‌کوین", per: "هر بیت‌کوین", href: "/crypto/btc", glaze: "plum", motif: { kind: "facet", sides: 6, turns: 6 }, glyph: "₿" },
  ETH: { name: "اتریوم", per: "هر اتریوم", href: "/crypto/eth", glaze: "plum", motif: { kind: "facet", sides: 3, turns: 8 }, glyph: "Ξ" }
};

/** Melted gold is a market of several quotes, not one convertible unit. */
export const MELTED_VISUAL: TileVisual = { glaze: "umber", motif: { kind: "star" }, glyph: "۷۰۵" };

/** Resolves a dynamic route such as /currencies/aed; null for anything not on the list. */
export function assetIdFromPath(path: string): ConversionId | null {
  const match = (Object.keys(ASSET_VISUALS) as ConversionId[]).find(
    (id) => ASSET_VISUALS[id].href === path
  );
  return match ?? null;
}
