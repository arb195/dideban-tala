import { Globe2 } from "lucide-react";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import { formatMarketTime, formatUsd } from "@/lib/formatters";
import type { MarketAsset } from "@/lib/market/types";

export function OunceCard({ asset }: { asset: MarketAsset | null }) {
  return (
    <section className="surface p-4 sm:p-5" aria-labelledby="ounce-title">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Globe2 className="size-4 text-[var(--gold)]" aria-hidden="true" />
          <h2 id="ounce-title" className="text-sm font-bold">اونس جهانی طلا</h2>
        </div>
        <span className="text-[11.5px] text-[var(--muted)]">XAU / USD</span>
      </div>
      <p className="numeric mt-5 text-2xl font-black">{formatUsd(asset?.price)}</p>
      <div className="mt-3">
        <PriceMovement change={asset?.change ?? null} percent={asset?.changePercent ?? null} showAmount={false} />
      </div>
      <p className="mt-5 border-t border-[var(--border-soft)] pt-3 text-[11.5px] text-[var(--muted)]">
        بروزرسانی: <span className="numeric">{formatMarketTime(asset?.timestampJalali, asset?.timestamp)}</span>
      </p>
    </section>
  );
}
