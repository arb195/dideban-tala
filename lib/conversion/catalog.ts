import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

/** Only tradeable, explicitly unit-labelled quotes. Do not expose bubble amounts or indices as assets. */
export const CONVERSION_CATALOG = [
  { id: "IRT", label: "تومان ایران", short: "تومان", ticker: "IRT", group: "money", unit: "تومان" },
  { id: "USD", label: "دلار آمریکا (آزاد)", short: "دلار", ticker: "USD", group: "money", unit: "دلار" },
  { id: "EUR", label: "یورو (آزاد)", short: "یورو", ticker: "EUR", group: "money", unit: "یورو" },
  { id: "AED", label: "درهم امارات", short: "درهم", ticker: "AED", group: "money", unit: "درهم" },
  { id: "GBP", label: "پوند انگلیس", short: "پوند", ticker: "GBP", group: "money", unit: "پوند" },
  { id: "CAD", label: "دلار کانادا", short: "دلار کانادا", ticker: "CAD", group: "money", unit: "دلار کانادا" },
  { id: "CHF", label: "فرانک سوئیس", short: "فرانک", ticker: "CHF", group: "money", unit: "فرانک" },
  { id: "TRY", label: "لیر ترکیه", short: "لیر", ticker: "TRY", group: "money", unit: "لیر" },
  { id: "CNY", label: "یوان چین", short: "یوان", ticker: "CNY", group: "money", unit: "یوان" },
  { id: "GOLD18", label: "طلای ۱۸ عیار", short: "طلای ۱۸ عیار", ticker: "18K", group: "gold", unit: "گرم" },
  { id: "GOLD24", label: "طلای ۲۴ عیار", short: "طلای ۲۴ عیار", ticker: "24K", group: "gold", unit: "گرم" },
  { id: "OUNCE", label: "اونس جهانی طلا", short: "اونس طلا", ticker: "XAU", group: "gold", unit: "اونس" },
  { id: "MESGHAL", label: "مثقال طلا", short: "مثقال طلا", ticker: "MES", group: "gold", unit: "مثقال" },
  { id: "EMAMI", label: "سکه امامی", short: "سکه امامی", ticker: "EMM", group: "coin", unit: "قطعه" },
  { id: "BAHAR", label: "سکه بهار آزادی", short: "سکه بهار", ticker: "BHR", group: "coin", unit: "قطعه" },
  { id: "HALF", label: "نیم‌سکه", short: "نیم‌سکه", ticker: "1/2", group: "coin", unit: "قطعه" },
  { id: "QUARTER", label: "ربع‌سکه", short: "ربع‌سکه", ticker: "1/4", group: "coin", unit: "قطعه" },
  { id: "GERAMI", label: "سکه گرمی", short: "سکه گرمی", ticker: "1G", group: "coin", unit: "قطعه" },
  { id: "USDT", label: "تتر بازار ایران", short: "تتر", ticker: "USDT", group: "crypto", unit: "تتر" },
  { id: "BTC", label: "بیت‌کوین", short: "بیت‌کوین", ticker: "BTC", group: "crypto", unit: "بیت‌کوین" },
  { id: "ETH", label: "اتریوم", short: "اتریوم", ticker: "ETH", group: "crypto", unit: "اتریوم" }
] as const;

export type ConversionId = (typeof CONVERSION_CATALOG)[number]["id"];
export type ConversionGroup = (typeof CONVERSION_CATALOG)[number]["group"];
export const CONVERSION_GROUP_NAMES: Record<ConversionGroup, string> = {
  money: "واحدهای پولی", gold: "طلا", coin: "سکه", crypto: "دارایی دیجیتال"
};

export function getConversionOption(id: ConversionId) {
  return CONVERSION_CATALOG.find((item) => item.id === id)!;
}

export function getConversionAsset(snapshot: MarketSnapshot, id: ConversionId): MarketAsset | null {
  switch (id) {
    case "IRT": return null;
    case "USD": return snapshot.usd;
    case "EUR": return snapshot.eur;
    case "AED": return snapshot.aed;
    case "GBP": return snapshot.gbp;
    case "CAD": return snapshot.cad;
    case "CHF": return snapshot.chf;
    case "TRY": return snapshot.tryRate;
    case "CNY": return snapshot.cny;
    case "GOLD18": return snapshot.gold18;
    case "GOLD24": return snapshot.gold24;
    case "MESGHAL": return snapshot.marketMesghal;
    case "OUNCE": return snapshot.ounce;
    case "EMAMI": return snapshot.coins.emami ?? null;
    case "BAHAR": return snapshot.coins.bahar ?? null;
    case "HALF": return snapshot.coins.half ?? null;
    case "QUARTER": return snapshot.coins.quarter ?? null;
    case "GERAMI": return snapshot.coins.gerami ?? null;
    case "USDT": return snapshot.usdt;
    case "BTC": return snapshot.btc;
    case "ETH": return snapshot.eth;
  }
}

export type QuoteResult = {
  priceInToman: number | null;
  timestamp: string | null;
  dependencies: string[];
  reason: string | null;
};

function invalidReason(asset: MarketAsset | null, snapshot: MarketSnapshot): string | null {
  if (!asset || asset.price === null || !Number.isFinite(asset.price) || asset.price <= 0) return "نرخ این نماد در API موجود یا معتبر نیست.";
  if (!Number.isFinite(asset.unitSize) || asset.unitSize <= 0) return "اندازه واحد این نماد معتبر نیست.";
  if (asset.stale || asset.quality.length) return "نرخ این نماد در منبع، قدیمی یا دارای هشدار کیفیت است.";
  const source = Date.parse(asset.timestamp ?? "");
  const generated = Date.parse(snapshot.generatedAt);
  if (!Number.isFinite(source) || !Number.isFinite(generated) || source > generated + 10 * 60 * 1000 || generated - source > 72 * 3600_000) {
    return "زمان این نرخ نامعتبر است یا بیش از ۷۲ ساعت از آن گذشته است.";
  }
  return null;
}

/** Quote must be normalized to a price for ONE display unit in Iranian toman. */
export function quoteInToman(snapshot: MarketSnapshot, id: ConversionId): QuoteResult {
  if (id === "IRT") return { priceInToman: 1, timestamp: null, dependencies: [], reason: null };
  const asset = getConversionAsset(snapshot, id);
  const reason = invalidReason(asset, snapshot);
  if (reason || !asset) return { priceInToman: null, timestamp: asset?.timestamp ?? null, dependencies: [], reason };
  let price = asset.price! / asset.unitSize;
  if (asset.currency === "USD") {
    const dollarReason = invalidReason(snapshot.usd, snapshot);
    if (dollarReason || !snapshot.usd) {
      return { priceInToman: null, timestamp: asset.timestamp, dependencies: ["USD"], reason: "تبدیل این نماد به تومان به نرخ معتبر دلار آزاد نیاز دارد." };
    }
    if (Math.abs(Date.parse(asset.timestamp!) - Date.parse(snapshot.usd.timestamp!)) > 72 * 3600_000) {
      return { priceInToman: null, timestamp: asset.timestamp, dependencies: ["USD"], reason: "اختلاف زمانی نرخ دلاری و دلار آزاد برای برآورد قابل قبول نیست." };
    }
    price *= snapshot.usd.price! / snapshot.usd.unitSize;
  } else if (asset.currency !== "IRT") {
    return { priceInToman: null, timestamp: asset.timestamp, dependencies: [], reason: `واحد قیمت‌گذاری ${asset.currency} پشتیبانی نمی‌شود.` };
  }
  if (!Number.isFinite(price) || price <= 0) return { priceInToman: null, timestamp: asset.timestamp, dependencies: [], reason: "خطای محاسبه نرخ این نماد." };
  return { priceInToman: price, timestamp: asset.timestamp, dependencies: asset.currency === "USD" ? ["USD"] : [], reason: null };
}

/** Enough digits to be exact for the unit (1 سوت = 0.001 گرم), without a noisy tail. */
function maxDecimals(id: ConversionId, value: number) {
  const { group } = getConversionOption(id);
  if (id === "IRT") return value >= 100 ? 0 : 2;
  if (id === "BTC" || id === "ETH") return 8;
  if (group === "gold" || group === "coin") return value >= 0.01 ? 3 : 6;
  return value >= 1 ? 2 : 6;
}

export function displayConversionNumber(value: number | null | undefined, id: ConversionId) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const max = maxDecimals(id, value);
  const format = (input: number) =>
    new Intl.NumberFormat("en-US", { maximumFractionDigits: max }).format(input);
  if (value > 0 && value < 10 ** -max) return `< ${format(10 ** -max)}`;
  return format(value);
}

export function isConversionId(value: unknown): value is ConversionId {
  return CONVERSION_CATALOG.some((item) => item.id === value);
}

export type ConversionResult = { value: number | null; rate: number | null; reason: string | null; indicative: boolean };
export function convertMarketAmount(snapshot: MarketSnapshot, amount: number, from: ConversionId, to: ConversionId): ConversionResult {
  if (!Number.isFinite(amount) || amount < 0) return { value: null, rate: null, reason: "مقدار ورودی باید عددی نامنفی باشد.", indicative: false };
  if (from === to) return { value: amount, rate: 1, reason: null, indicative: false };
  const fromQuote = quoteInToman(snapshot, from);
  const toQuote = quoteInToman(snapshot, to);
  const reason = fromQuote.reason ?? toQuote.reason;
  if (reason || fromQuote.priceInToman === null || toQuote.priceInToman === null) return { value: null, rate: null, reason: reason ?? "نرخ تبدیل موجود نیست.", indicative: true };
  const rate = fromQuote.priceInToman / toQuote.priceInToman;
  const value = amount * rate;
  if (!Number.isFinite(rate) || !Number.isFinite(value)) return { value: null, rate: null, reason: "مقدار واردشده بیش از حد بزرگ است.", indicative: true };
  return { value, rate, reason: null, indicative: true };
}

/**
 * Formats what the user is typing in an amount field: Persian/Arabic digits become
 * Latin, stray characters are dropped and the integer part is grouped by thousands
 * ("1234567.5" → "1,234,567.5"). The result stays parseable by parsePersianAmount.
 */
export function formatAmountInput(raw: string): string {
  const cleaned = raw
    .replace(/[۰-۹]/g, ch => String(ch.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, ch => String(ch.charCodeAt(0) - 1632))
    .replace(/٫/g, ".")
    .replace(/[^\d.]/g, "");
  const dot = cleaned.indexOf(".");
  const intRaw = dot === -1 ? cleaned : cleaned.slice(0, dot);
  const frac = dot === -1 ? "" : cleaned.slice(dot + 1).replace(/\./g, "");
  const intPart = intRaw.replace(/^0+(?=\d)/, "") || (dot !== -1 ? "0" : "");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return dot === -1 ? grouped : `${grouped}.${frac}`;
}

export function parsePersianAmount(raw: string): number | null {
  const normalized = raw.trim()
    .replace(/[۰-۹]/g, ch => String(ch.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, ch => String(ch.charCodeAt(0) - 1632))
    .replace(/[٬,\s\u200c]/g, "")
    .replace(/٫/g, ".");
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
  const amount = Number(normalized);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}
