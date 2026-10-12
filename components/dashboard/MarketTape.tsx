import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { Amount } from "@/components/ui/Amount";
import { formatSignedPercent } from "@/lib/formatters";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";
import { cn } from "@/lib/utils";

function isFresh(generatedAt: string, hasStale: boolean) {
  const time = new Date(generatedAt).getTime();
  return Number.isFinite(time) && !hasStale && Date.now() - time <= 45 * 60_000;
}

export function MarketTape({ data }: { data: MarketSnapshot }) {
  const items: { label: string; href: string; asset: MarketAsset | null }[] = [
    { label: "طلای ۱۸", href: "/", asset: data.gold18 },
    { label: "دلار آزاد", href: "/currencies/usd", asset: data.usd },
    { label: "یورو", href: "/currencies/eur", asset: data.eur },
    { label: "سکه امامی", href: "/coins", asset: data.coins.emami ?? null }
  ];
  const live = isFresh(data.generatedAt, data.health.hasStaleData);
  return <section className="market-tape" aria-label="قیمت‌های منتخب بازار">
    <div className="market-tape-label"><span className="market-live-dot" data-live={live} aria-hidden="true" /><span className="market-tape-label-text">نمای بازار</span></div>
    <div className="market-tape-items">{items.map(({label, href, asset}) => {
      const pct = asset?.changePercent ?? null;
      const warn = Boolean(asset?.stale || asset?.quality.length);
      return <Link key={label} href={href} className="market-tape-item" title={warn ? "این نرخ قدیمی یا دارای هشدار کیفیت است" : `مشاهده جزئیات ${label}`} aria-label={`${label}، مشاهده جزئیات${warn ? "، دارای هشدار کیفیت" : ""}`}>
        <span>{label}</span>
        <Amount value={asset?.price} className="market-tape-price"/>
        {pct !== null ? <span className={cn("numeric market-tape-change", pct > 0 && "text-[var(--positive)]", pct < 0 && "text-[var(--negative)]", pct === 0 && "text-[var(--muted)]")}>{formatSignedPercent(pct)}</span> : null}
        <ArrowUpLeft size={12} strokeWidth={1.8} aria-hidden="true" />
      </Link>;
    })}</div>
  </section>;
}
