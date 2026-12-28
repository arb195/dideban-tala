/** Usual shop figures. All of them stay editable, because they differ per shop and year. */
export const PURCHASE_DEFAULTS = { makingPercent: 15, profitPercent: 7, taxPercent: 10 } as const;

export type PurchaseRates = {
  pricePerGram: number;
  makingPercent: number;
  profitPercent: number;
  taxPercent: number;
};

export type PurchaseQuote = {
  weight: number;
  gold: number;
  making: number;
  profit: number;
  tax: number;
  total: number;
  /** Share of the total that is gold itself, 0–100. */
  goldShare: number;
};

function usable(rates: PurchaseRates) {
  const { pricePerGram, makingPercent, profitPercent, taxPercent } = rates;
  return (
    Number.isFinite(pricePerGram) &&
    pricePerGram > 0 &&
    [makingPercent, profitPercent, taxPercent].every((value) => Number.isFinite(value) && value >= 0)
  );
}

/**
 * Iranian jewellery invoice: profit applies to gold + making, and VAT applies only to
 * making + profit, because the gold itself is exempt.
 */
export function quoteByWeight(weight: number, rates: PurchaseRates): PurchaseQuote | null {
  if (!Number.isFinite(weight) || weight <= 0 || !usable(rates)) return null;
  const gold = weight * rates.pricePerGram;
  const making = gold * (rates.makingPercent / 100);
  const profit = (gold + making) * (rates.profitPercent / 100);
  const tax = (making + profit) * (rates.taxPercent / 100);
  const total = gold + making + profit + tax;
  if (!Number.isFinite(total)) return null;
  return { weight, gold, making, profit, tax, total, goldShare: (gold / total) * 100 };
}

/** The total grows in proportion to weight, so a budget maps back to one weight. */
export function quoteByBudget(budget: number, rates: PurchaseRates): PurchaseQuote | null {
  if (!Number.isFinite(budget) || budget <= 0) return null;
  const perGram = quoteByWeight(1, rates);
  return perGram && quoteByWeight(budget / perGram.total, rates);
}
