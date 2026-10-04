import { Coins } from "lucide-react";
import { formatSignedToman, formatToman } from "@/lib/formatters";
import type { MarketAsset } from "@/lib/market/types";

function CoinItem({
  title,
  asset,
  bubble
}: {
  title: string;
  asset: MarketAsset | null | undefined;
  bubble: MarketAsset | null | undefined;
}) {
  return (
    <div className="border-t border-[var(--border-soft)] py-3 first:border-t-0 sm:border-t-0 sm:border-r sm:border-[var(--border-soft)] sm:px-4 sm:first:border-r-0 sm:first:pr-0">
      <p className="text-xs font-bold">{title}</p>
      <p className="numeric mt-2 text-sm font-black">{formatToman(asset?.price)}</p>
      <p className="mt-2 text-[10px] text-[var(--muted)]">
        حباب: <span className="numeric text-[var(--text)]">{formatSignedToman(bubble?.price)}</span>
      </p>
    </div>
  );
}

export function CoinGrid({ coins }: {
  coins: {
    emami?: MarketAsset | null;
    emamiBubble?: MarketAsset | null;
    half?: MarketAsset | null;
    halfBubble?: MarketAsset | null;
    quarter?: MarketAsset | null;
    quarterBubble?: MarketAsset | null;
    gerami?: MarketAsset | null;
    geramiBubble?: MarketAsset | null;
  };
}) {
  return (
    <section className="surface p-4 sm:p-5" aria-labelledby="coins-title">
      <div className="flex items-center gap-2">
        <Coins className="size-4 text-[var(--gold)]" aria-hidden="true" />
        <h2 id="coins-title" className="text-sm font-bold">سکه و حباب سکه</h2>
      </div>
      <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4">
        <CoinItem title="سکه امامی" asset={coins.emami} bubble={coins.emamiBubble} />
        <CoinItem title="نیم سکه" asset={coins.half} bubble={coins.halfBubble} />
        <CoinItem title="ربع سکه" asset={coins.quarter} bubble={coins.quarterBubble} />
        <CoinItem title="سکه گرمی" asset={coins.gerami} bubble={coins.geramiBubble} />
      </div>
    </section>
  );
}
