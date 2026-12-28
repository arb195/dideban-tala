import { describe, expect, it } from "vitest";
import { CONVERSION_CATALOG, displayConversionNumber, isConversionId } from "@/lib/conversion/catalog";
import { quoteByBudget, quoteByWeight } from "@/lib/conversion/purchase";
import { searchAssets } from "@/lib/conversion/search";
import { formatSnapshotDay, tomanInWords } from "@/lib/formatters";
import { ASSET_VISUALS, assetIdFromPath } from "@/lib/market/asset-visuals";

const rates = { pricePerGram: 10_000_000, makingPercent: 15, profitPercent: 7, taxPercent: 10 };

describe("gold purchase invoice", () => {
  it("taxes making and profit, never the gold itself", () => {
    const quote = quoteByWeight(10, rates)!;
    expect(quote.gold).toBeCloseTo(100_000_000);
    expect(quote.making).toBeCloseTo(15_000_000);
    expect(quote.profit).toBeCloseTo(8_050_000);
    expect(quote.tax).toBeCloseTo(2_305_000);
    expect(quote.total).toBeCloseTo(125_355_000);
    expect(quote.goldShare).toBeCloseTo(79.77, 1);
  });

  it("finds the weight whose total is exactly the budget", () => {
    const quote = quoteByBudget(125_355_000, rates)!;
    expect(quote.weight).toBeCloseTo(10);
    expect(quote.total).toBeCloseTo(125_355_000);
  });

  it("equals the raw gold value when nothing is added", () => {
    const plain = { ...rates, makingPercent: 0, profitPercent: 0, taxPercent: 0 };
    expect(quoteByWeight(2, plain)!.total).toBe(20_000_000);
  });

  it("refuses impossible input instead of showing a made-up number", () => {
    expect(quoteByWeight(0, rates)).toBeNull();
    expect(quoteByWeight(Number.NaN, rates)).toBeNull();
    expect(quoteByWeight(1, { ...rates, pricePerGram: Number.NaN })).toBeNull();
    expect(quoteByWeight(1, { ...rates, makingPercent: -5 })).toBeNull();
    expect(quoteByBudget(-1, rates)).toBeNull();
  });
});

describe("amounts in words", () => {
  it("reads toman amounts by group", () => {
    expect(tomanInWords(249_515_000)).toBe("۲۴۹ میلیون و ۵۱۵ هزار تومان");
    expect(tomanInWords(1_000_000_000)).toBe("۱ میلیارد تومان");
    expect(tomanInWords(289_500)).toBe("۲۸۹ هزار و ۵۰۰ تومان");
  });
  it("stays silent for tiny, missing and absurd values", () => {
    expect(tomanInWords(999)).toBeNull();
    expect(tomanInWords(null)).toBeNull();
    expect(tomanInWords(1e16)).toBeNull();
  });
  it("uses the Tehran calendar day", () => {
    expect(formatSnapshotDay("2026-12-28T22:00:00.000Z")).toBe("سه‌شنبه ۸ دی ۱۴۰۵");
    expect(formatSnapshotDay("not a date")).toBe("");
  });
});

describe("displayed conversion numbers", () => {
  it("keeps the digits that matter for each unit", () => {
    expect(displayConversionNumber(24_899_000.4, "IRT")).toBe("24,899,000");
    expect(displayConversionNumber(0.40162, "GOLD18")).toBe("0.402");
    expect(displayConversionNumber(34.5423, "USD")).toBe("34.54");
    expect(displayConversionNumber(0.00070954, "BTC")).toBe("0.00070954");
    expect(displayConversionNumber(null, "USD")).toBe("—");
  });
});

describe("asset pages", () => {
  it("resolves the address of every asset that has its own dynamic page", () => {
    for (const { id } of CONVERSION_CATALOG) {
      const { href } = ASSET_VISUALS[id];
      if (/^\/(currencies|coins|crypto)\//.test(href)) expect(assetIdFromPath(href)).toBe(id);
    }
  });
  it("rejects unknown addresses", () => {
    expect(assetIdFromPath("/currencies/xyz")).toBeNull();
    expect(isConversionId("USD")).toBe(true);
    expect(isConversionId(["USD"])).toBe(false);
  });
});

describe("asset search", () => {
  const ids = (query: string) => searchAssets(query).map(({ id }) => id);
  it("matches Persian names, tickers and Persian digits", () => {
    expect(ids("دلار")).toEqual(["USD", "CAD"]);
    expect(ids("btc")).toEqual(["BTC"]);
    expect(ids("طلای 18")).toEqual(["GOLD18"]);
  });
  it("ignores half-spaces and Arabic letters", () => {
    expect(ids("نیم سکه")).toEqual(["HALF"]);
    expect(ids("سكه گرمي")).toEqual(["GERAMI"]);
  });
  it("lists everything for an empty query and nothing for nonsense", () => {
    expect(ids("  ")).toHaveLength(CONVERSION_CATALOG.length);
    expect(ids("qqq")).toEqual([]);
  });
});
