import Link from "next/link";
import { ArrowUpLeft, Globe2, Landmark } from "lucide-react";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import { Amount } from "@/components/ui/Amount";
import { formatUsd } from "@/lib/formatters";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

function Row({ name, code, asset, inUsd = false }: { name: string; code: string; asset: MarketAsset | null; inUsd?: boolean }) {
  return <div className="ledger-row"><div className="min-w-0"><span className="ledger-symbol numeric">{code}</span><span className="mr-2 text-xs font-semibold">{name}</span></div><div className="flex flex-wrap items-center justify-end gap-3"><div className="min-w-[100px] text-left">{inUsd ? <span className="numeric text-xs font-black" dir="ltr">{formatUsd(asset?.price)}</span> : <Amount value={asset?.price} className="text-xs font-black" />}</div><PriceMovement change={asset?.change ?? null} percent={asset?.changePercent ?? null} showAmount={false}/>{asset?.stale || asset?.quality.length ? <span className="text-[11.5px] text-[var(--warning)]">نیازمند بررسی</span> : null}</div></div>;
}

export function MarketDiscover({data}: {data: MarketSnapshot}) {
  return <div className="grid gap-4 lg:grid-cols-2">
    <section className="surface p-5 sm:p-6"><div className="section-head"><h2><Landmark className="size-4 text-[var(--gold)]"/>دیگر ارزهای بازار</h2><Link href="/convert" className="section-link">تبدیل ارز <ArrowUpLeft size={13}/></Link></div><p className="section-description">قیمت هر واحد در بازار آزاد، به تومان</p><div className="mt-4 divide-y divide-[var(--border-soft)]"><Row name="درهم امارات" code="AED" asset={data.aed}/><Row name="پوند انگلیس" code="GBP" asset={data.gbp}/><Row name="دلار کانادا" code="CAD" asset={data.cad}/><Row name="فرانک سوئیس" code="CHF" asset={data.chf}/><Row name="لیر ترکیه" code="TRY" asset={data.tryRate}/><Row name="یوان چین" code="CNY" asset={data.cny}/></div></section>
    <section className="surface p-5 sm:p-6"><div className="section-head"><h2><Globe2 className="size-4 text-[var(--gold)]"/>دارایی‌های دیجیتال</h2></div><p className="section-description">تتر به تومان؛ بیت‌کوین و اتریوم به دلار</p><div className="mt-4 divide-y divide-[var(--border-soft)]"><Row name="تتر" code="USDT" asset={data.usdt}/><Row name="بیت‌کوین" code="BTC" asset={data.btc} inUsd/><Row name="اتریوم" code="ETH" asset={data.eth} inUsd/></div><p className="mt-6 border-t border-[var(--border-soft)] pt-4 text-[12.5px] leading-7 text-[var(--muted)]">ارزش تومانی رمزارزهای دلاری در <Link href="/convert" className="font-bold text-[var(--gold-soft)] hover:underline">مبدل دیدبان</Link> با نرخ دلار آزاد محاسبه می‌شود.</p></section>
  </div>;
}
