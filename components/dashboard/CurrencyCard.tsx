import { DollarSign } from "lucide-react";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import { Amount } from "@/components/ui/Amount";
import { formatMarketTime } from "@/lib/formatters";
import type { MarketAsset } from "@/lib/market/types";

export function CurrencyCard({ asset }: { asset: MarketAsset | null }) {
  return (
    <section className="surface p-4 sm:p-5" aria-labelledby="usd-title">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <DollarSign className="size-4 text-[var(--gold)]" aria-hidden="true" />
          <h2 id="usd-title" className="text-sm font-bold">دلار آزاد</h2>
        </div>
        <span className="text-[10px] text-[var(--muted)]">بازار آزاد</span>
      </div>
      <Amount value={asset?.price} className="mt-5 text-2xl font-black" />
      <div className="mt-3">
        <PriceMovement change={asset?.change ?? null} percent={asset?.changePercent ?? null} />
      </div>
      <p className="mt-5 border-t border-[var(--border-soft)] pt-3 text-[10px] text-[var(--muted)]">
        بروزرسانی: <span className="numeric">{formatMarketTime(asset?.timestampJalali, asset?.timestamp)}</span>
      </p>
    </section>
  );
}
