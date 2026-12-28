const numberFormatters = new Map<string, Intl.NumberFormat>();

function plainFormatter(decimals: number, signed: boolean) {
  const key = `${decimals}${signed}`;
  let formatter = numberFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("fa-IR-u-nu-latn", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      signDisplay: signed ? "exceptZero" : "auto"
    });
    numberFormatters.set(key, formatter);
  }
  return formatter;
}

const persianDigits = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 });

const decimalFormatter = new Intl.NumberFormat("fa-IR-u-nu-latn", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const signedDecimalFormatter = new Intl.NumberFormat("fa-IR-u-nu-latn", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "exceptZero"
});

export function formatNumber(value: number | null | undefined, decimals = 0) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return plainFormatter(decimals, false).format(value);
}

export function formatToman(value: number | null | undefined) {
  const formatted = formatNumber(value);
  return formatted === "—" ? formatted : `${formatted} تومان`;
}

export function formatSignedToman(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${plainFormatter(0, true).format(value)} تومان`;
}

export function formatUsd(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `$${decimalFormatter.format(value)}`;
}

export function formatPercent(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${decimalFormatter.format(value)}٪`;
}

export function formatSignedPercent(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${signedDecimalFormatter.format(value)}٪`;
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fa-IR-u-nu-latn", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran"
  }).format(date);
}

export function formatMarketTime(
  timestampJalali: string | null | undefined,
  timestamp: string | null | undefined
) {
  if (timestampJalali) return timestampJalali;
  return formatDate(timestamp);
}

export function formatSignedNumber(value: number | null | undefined, decimals = 0) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return plainFormatter(decimals, true).format(value);
}

/** "249515000" → "۲۴۹ میلیون و ۵۱۵ هزار تومان", so a long row of zeros is easy to check. */
export function tomanInWords(value: number | null | undefined): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  let rest = Math.round(value);
  if (rest < 1_000 || rest >= 1e15) return null;
  const parts: string[] = [];
  for (const [size, name] of [
    [1e9, " میلیارد"],
    [1e6, " میلیون"],
    [1e3, " هزار"],
    [1, ""]
  ] as const) {
    const count = Math.floor(rest / size);
    if (count) parts.push(`${persianDigits.format(count)}${name}`);
    rest %= size;
  }
  return `${parts.join(" و ")} تومان`;
}

/** Weekday and Jalali date of the snapshot, in Tehran time: "دوشنبه ۷ دی ۱۴۰۵". */
export function formatSnapshotDay(generatedAt: string) {
  const date = new Date(generatedAt);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Tehran"
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("weekday")} ${get("day")} ${get("month")} ${get("year")}`;
}
