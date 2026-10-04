import { Gem } from "lucide-react";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import { Amount } from "@/components/ui/Amount";
import { formatMarketTime } from "@/lib/formatters";
import type { MarketAsset } from "@/lib/market/types";

export function GoldPriceCard({ asset }: { asset: MarketAsset | null }) {
  return (
    <section className="surface relative overflow-hidden p-5 sm:p-6" aria-labelledby="gold18-title">
      <div className="absolute inset-y-0 right-0 w-1 bg-[var(--gold)]" aria-hidden="true" />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Gem className="size-4 text-[var(--gold)]" aria-hidden="true" />
            <h1 id="gold18-title" className="text-sm font-bold text-[var(--muted)]">طلای ۱۸ عیار</h1>
          </div>
          <Amount value={asset?.price} className="mt-4 text-[1.9rem] font-black tracking-tight sm:text-4xl" />
          <div className="mt-3">
            <PriceMovement change={asset?.change ?? null} percent={asset?.changePercent ?? null} />
          </div>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-bold text-[var(--gold-soft)]">
          گرم ۱۸ عیار
        </span>
      </div>

      <div className="mt-6 grid grid-cols-3 divide-x divide-x-reverse divide-[var(--border-soft)] border-t border-[var(--border-soft)] pt-4 text-[11px]">
        <div className="px-3 first:pr-0">
          <span className="block text-[var(--muted)]">بیشینه</span>
          <Amount value={asset?.high} className="mt-1 flex font-semibold" />
        </div>
        <div className="px-3">
          <span className="block text-[var(--muted)]">کمینه</span>
          <Amount value={asset?.low} className="mt-1 flex font-semibold" />
        </div>
        <div className="px-3 last:pl-0">
          <span className="block text-[var(--muted)]">بسته‌شدن قبل</span>
          <Amount value={asset?.previousClose} className="mt-1 flex font-semibold" />
        </div>
      </div>

      <p className="mt-4 text-[10px] text-[var(--muted)]">
        زمان قیمت: <span className="numeric">{formatMarketTime(asset?.timestampJalali, asset?.timestamp)}</span>
      </p>
    </section>
  );
}
