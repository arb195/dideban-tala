import Link from "next/link";
import { DollarSign, Euro, ArrowUpLeft } from "lucide-react";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import { Amount } from "@/components/ui/Amount";
import { formatMarketTime } from "@/lib/formatters";
import type { MarketAsset } from "@/lib/market/types";

export function CurrencyCard({ asset, title = "دلار آزاد", href = "/currencies/usd" }: {
  asset: MarketAsset | null;
  title?: string;
  href?: string;
}) {
  const Icon = href.endsWith("eur") ? Euro : DollarSign;
  return (
    <section className="surface h-full p-4 sm:p-5" aria-label={title}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2"><Icon className="size-4 text-[var(--gold)]" aria-hidden="true" /><h2 className="text-sm font-bold">{title}</h2></div>
        <Link href={href} className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--gold-soft)] hover:underline" aria-label={`تحلیل ${title}`}>
          تحلیل <ArrowUpLeft className="size-3" aria-hidden="true" />
        </Link>
      </div>
      <Amount value={asset?.price} className="mt-5 text-2xl font-black" />
      <div className="mt-3"><PriceMovement change={asset?.change ?? null} percent={asset?.changePercent ?? null}/></div>
      <p className="mt-5 border-t border-[var(--border-soft)] pt-3 text-[10px] text-[var(--muted)]">
        بروزرسانی: <span className="numeric">{formatMarketTime(asset?.timestampJalali, asset?.timestamp)}</span>
        {asset?.stale ? <span className="mr-2 text-[var(--warning)]">(قدیمی)</span> : null}
      </p>
    </section>
  );
}
