import { Banknote, Coins, Euro, DollarSign } from "lucide-react";
import { Amount } from "@/components/ui/Amount";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import { formatMarketTime } from "@/lib/formatters";
import type { MarketAsset } from "@/lib/market/types";

export function AssetHero({ asset, title, detail, kind }: {asset: MarketAsset | null; title: string; detail: string; kind: "usd" | "eur" | "coin" | "other"}) {
  const Icon = kind === "usd" ? DollarSign : kind === "eur" ? Euro : kind === "coin" ? Coins : Banknote;
  return <section className="surface gold-feature @container relative h-full p-5 sm:p-7" aria-label={title}>
    <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><Icon className="size-4 text-[var(--gold)]" aria-hidden="true"/><h2 className="text-sm font-bold">{title}</h2></div><span className="asset-unit">{detail}</span></div>
    <p className="mt-9 text-xs text-[var(--muted)]">قیمت فعلی بازار</p>
    <Amount value={asset?.price} countUp className="mt-2 text-[2.1rem] font-black leading-tight tracking-tight @min-[22rem]:text-[2.8rem]" />
    <div className="mt-4"><PriceMovement change={asset?.change ?? null} percent={asset?.changePercent ?? null} /></div>
    <div className="mt-9 grid grid-cols-3 divide-x divide-x-reverse divide-[var(--border-soft)] border-t border-[var(--border-soft)] pt-5">
      {[{label:"بیشینه روز",value:asset?.high},{label:"کمینه روز",value:asset?.low},{label:"بسته‌شدن قبلی",value:asset?.previousClose}].map(item => <div key={item.label} className="min-w-0 px-3 first:pr-0 last:pl-0"><p className="text-[11.5px] text-[var(--muted)]">{item.label}</p><Amount value={item.value} className="mt-2 text-xs font-bold" unitClassName="hidden @min-[24rem]:inline" /></div>)}
    </div>
    <p className="mt-5 text-[11.5px] text-[var(--muted)]">زمان نرخ: <span className="numeric">{formatMarketTime(asset?.timestampJalali, asset?.timestamp)}</span>{asset?.stale || asset?.quality.length ? <span className="mr-2 text-[var(--warning)]">نرخ قدیمی یا دارای هشدار کیفیت</span> : null}</p>
  </section>;
}
