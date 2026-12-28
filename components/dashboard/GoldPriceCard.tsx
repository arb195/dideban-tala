import { Gem } from "lucide-react";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import { Amount } from "@/components/ui/Amount";
import { formatMarketTime } from "@/lib/formatters";
import type { MarketAsset } from "@/lib/market/types";

export function GoldPriceCard({ asset }: { asset: MarketAsset | null }) {
  return <section className="surface gold-feature @container relative h-full overflow-hidden p-5 sm:p-7" aria-labelledby="gold18-title">
    <div className="flex items-start justify-between gap-4"><div className="flex items-center gap-2"><Gem className="size-4 text-[var(--gold)]" aria-hidden="true"/><h2 id="gold18-title" className="text-sm font-bold">طلای ۱۸ عیار</h2></div><span className="asset-unit">هر گرم / تومان</span></div>
    <p className="mt-9 text-xs text-[var(--muted)]">آخرین قیمت ثبت‌شده</p>
    <Amount value={asset?.price} countUp className="mt-2 text-[2.1rem] font-black leading-tight tracking-tight @min-[20rem]:text-[2.8rem]" />
    <div className="mt-4"><PriceMovement change={asset?.change ?? null} percent={asset?.changePercent ?? null} /></div>
    <div className="mt-9 grid grid-cols-3 divide-x divide-x-reverse divide-[var(--border-soft)] border-t border-[var(--border-soft)] pt-5">
      {[{label:"بیشینه",value:asset?.high},{label:"کمینه",value:asset?.low},{label:"بسته‌شدن قبل",value:asset?.previousClose}].map((item) => <div key={item.label} className="min-w-0 px-3 first:pr-0 last:pl-0"><p className="text-[11.5px] text-[var(--muted)]">{item.label}</p><Amount value={item.value} className="mt-2 text-xs font-bold" unitClassName="hidden @min-[22rem]:inline" /></div>)}
    </div>
    <div className="mt-5 text-[11.5px] text-[var(--muted)]">زمان نرخ: <span className="numeric">{formatMarketTime(asset?.timestampJalali, asset?.timestamp)}</span>{asset?.stale || asset?.quality.length ? <span className="mr-2 text-[var(--warning)]">دارای هشدار کیفیت</span> : null}</div>
  </section>;
}
