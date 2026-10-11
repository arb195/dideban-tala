import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { Amount } from "@/components/ui/Amount";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

export function MarketTape({ data }: { data: MarketSnapshot }) {
  const items: { label: string; href: string; asset: MarketAsset | null }[] = [
    { label: "طلای ۱۸", href: "/", asset: data.gold18 },
    { label: "دلار آزاد", href: "/currencies/usd", asset: data.usd },
    { label: "یورو", href: "/currencies/eur", asset: data.eur },
    { label: "سکه امامی", href: "/coins", asset: data.coins.emami ?? null }
  ];
  return <section className="market-tape" aria-label="قیمت‌های منتخب بازار">
    <div className="market-tape-label"><span className="market-live-dot" />نمای بازار</div>
    <div className="market-tape-items">{items.map(({label, href, asset}) => <Link key={label} href={href} className="market-tape-item" title={asset?.stale || asset?.quality.length ? "این نرخ قدیمی یا دارای هشدار کیفیت است" : undefined} aria-label={`${label}، مشاهده جزئیات${asset?.stale || asset?.quality.length ? "، دارای هشدار کیفیت" : ""}`}><span>{label}</span><Amount value={asset?.price} className="market-tape-price"/><ArrowUpLeft size={12} strokeWidth={1.8} aria-hidden="true" /></Link>)}</div>
  </section>;
}
