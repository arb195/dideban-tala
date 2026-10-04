const numberFormatter = new Intl.NumberFormat("fa-IR-u-nu-latn", {
  maximumFractionDigits: 0
});

const decimalFormatter = new Intl.NumberFormat("fa-IR-u-nu-latn", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const signedDecimalFormatter = new Intl.NumberFormat("fa-IR-u-nu-latn", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "exceptZero"
});

const signedNumberFormatter = new Intl.NumberFormat("fa-IR-u-nu-latn", {
  maximumFractionDigits: 0,
  signDisplay: "exceptZero"
});

export function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return numberFormatter.format(value);
}

export function formatToman(value: number | null | undefined) {
  const formatted = formatNumber(value);
  return formatted === "—" ? formatted : `${formatted} تومان`;
}

export function formatSignedToman(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${signedNumberFormatter.format(value)} تومان`;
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

export function formatSignedNumber(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return signedNumberFormatter.format(value);
}
