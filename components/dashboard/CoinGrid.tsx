import { Coins } from "lucide-react";
import { Amount } from "@/components/ui/Amount";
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
    <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)]/50 p-3 [&:nth-child(n+3)]:mt-3">
      <p className="text-xs font-bold">{title}</p>
      <Amount value={asset?.price} className="mt-2 flex text-base font-black" />
      <p className="mt-2 flex items-baseline gap-1.5 text-[11px] text-[var(--muted)]">
        حباب:
        <Amount
          value={bubble?.price}
          signed
          className={
            bubble?.price == null ? "text-[var(--text)]" : bubble.price > 0 ? "text-[var(--sell)]" : "text-[var(--buy)]"
          }
        />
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
      <div className="mt-4 grid grid-cols-2 gap-x-4">
        <CoinItem title="سکه امامی" asset={coins.emami} bubble={coins.emamiBubble} />
        <CoinItem title="نیم سکه" asset={coins.half} bubble={coins.halfBubble} />
        <CoinItem title="ربع سکه" asset={coins.quarter} bubble={coins.quarterBubble} />
        <CoinItem title="سکه گرمی" asset={coins.gerami} bubble={coins.geramiBubble} />
      </div>
    </section>
  );
}
