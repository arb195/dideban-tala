import Link from "next/link";
import { Amount } from "@/components/ui/Amount";
import { formatSignedPercent } from "@/lib/formatters";
import { classifySnapshotAge } from "@/lib/market/freshness";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";
import { cn } from "@/lib/utils";

function isFresh(generatedAt: string, hasStale: boolean) {
  return !hasStale && classifySnapshotAge(generatedAt, Date.now()) === "fresh";
}

/** Four headline quotes. Unit (تومان) is stated once, not repeated per item. */
export function MarketTape({ data }: { data: MarketSnapshot }) {
  const items: { label: string; href: string; asset: MarketAsset | null }[] = [
    { label: "طلای ۱۸", href: "/gold", asset: data.gold18 },
    { label: "دلار", href: "/currencies/usd", asset: data.usd },
    { label: "یورو", href: "/currencies/eur", asset: data.eur },
    { label: "سکه امامی", href: "/coins", asset: data.coins.emami ?? null }
  ];
  const live = isFresh(data.generatedAt, data.health.hasStaleData);
  return <section className="market-tape" aria-label="قیمت‌های منتخب بازار، به تومان">
    <div className="market-tape-items">{items.map(({label, href, asset}) => {
      const pct = asset?.changePercent ?? null;
      const warn = Boolean(asset?.stale || asset?.quality.length);
      return <Link key={label} href={href} className="market-tape-item" aria-label={`${label}، مشاهده جزئیات${warn ? "، دارای هشدار کیفیت" : ""}`}>
        <span className="market-tape-name">{label}{warn ? <span className="market-tape-warn" aria-hidden="true" /> : null}</span>
        <Amount value={asset?.price} unit={null} className="market-tape-price"/>
        {pct !== null ? <span className={cn("numeric market-tape-change", pct > 0 && "is-up", pct < 0 && "is-down")}>{formatSignedPercent(pct)}</span> : null}
      </Link>;
    })}</div>
    <span className="market-tape-unit"><span className="market-live-dot" data-live={live} aria-hidden="true" />قیمت‌ها به تومان</span>
  </section>;
}
