"use client";

import Link from "next/link";
import { ArrowUpLeft, ArrowLeftRight, Banknote, Info } from "lucide-react";
import { AssetHero } from "@/components/markets/AssetHero";
import { PageIntro } from "@/components/layout/PageIntro";
import { MarketConverter } from "@/components/converter/MarketConverter";
import { DailyReading } from "@/components/markets/DailyReading";
import { DailyRange } from "@/components/dashboard/DailyRange";
import { MarketLayout } from "@/components/layout/MarketLayout";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import { Amount } from "@/components/ui/Amount";
import { indicativeEurUsdRate } from "@/lib/analysis/market-insights";
import { formatMarketTime, formatPercent } from "@/lib/formatters";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

function TradingFacts({ asset }: { asset: MarketAsset | null }) {
  const dayWidth = asset && !asset.stale && !asset.quality.length && asset.low !== null && asset.high !== null && asset.low > 0 && asset.high >= asset.low ? ((asset.high - asset.low) / asset.low) * 100 : null;
  return <section className="surface h-full p-5 sm:p-6"><div className="section-head"><h2>جزئیات معاملات روز</h2></div><dl className="mt-4 divide-y divide-[var(--border-soft)] text-xs"><div className="fact-row"><dt>قیمت آغازین</dt><dd><Amount value={asset?.open}/></dd></div><div className="fact-row"><dt>بسته‌شدن قبلی</dt><dd><Amount value={asset?.previousClose}/></dd></div><div className="fact-row"><dt>دامنه نوسان روز</dt><dd className="numeric">{formatPercent(dayWidth)}</dd></div><div className="fact-row"><dt>تغییر نسبت به قبل</dt><dd><PriceMovement change={asset?.change ?? null} percent={asset?.changePercent ?? null} showAmount={false}/></dd></div></dl></section>;
}

function CurrencyLedger({ data }: {data: MarketSnapshot}) {
  const rows = [
    {name:"درهم امارات", symbol:"AED", asset:data.aed}, {name:"پوند انگلیس",symbol:"GBP",asset:data.gbp},
    {name:"دلار کانادا",symbol:"CAD",asset:data.cad}, {name:"فرانک سوئیس",symbol:"CHF",asset:data.chf},
    {name:"لیر ترکیه",symbol:"TRY",asset:data.tryRate}, {name:"یوان چین",symbol:"CNY",asset:data.cny}
  ];
  return <section className="surface p-5 sm:p-6"><div className="section-head"><h2><Banknote className="size-4 text-[var(--gold)]"/>تابلوی سایر ارزها</h2><span className="text-[10px] text-[var(--muted)]">هر واحد / تومان</span></div><div className="mt-4 divide-y divide-[var(--border-soft)]">{rows.map(row => <div key={row.symbol} className="ledger-row"><div className="flex items-center gap-3"><span className="ledger-symbol numeric">{row.symbol}</span><div><p className="text-xs font-semibold">{row.name}</p><p className="mt-1 text-[10px] text-[var(--muted)]">{formatMarketTime(row.asset?.timestampJalali,row.asset?.timestamp)}</p></div></div><div className="text-left"><Amount value={row.asset?.price} className="text-sm font-black"/><div className="mt-1"><PriceMovement change={row.asset?.change ?? null} percent={row.asset?.changePercent ?? null} showAmount={false}/></div>{row.asset?.stale || row.asset?.quality.length ? <p className="mt-1 text-[10px] text-[var(--warning)]">هشدار کیفیت</p> : null}</div></div>)}</div></section>;
}

export function CurrencyPageClient({ code, initialData }: {code: "usd" | "eur";initialData?: MarketSnapshot}) {
  const isUsd = code === "usd";
  return <MarketLayout initialData={initialData}>{data => {
    const asset = isUsd ? data.usd : data.eur;
    const cross = indicativeEurUsdRate(data.usd,data.eur);
    const displayCross = cross === null ? null : isUsd ? 1/cross : cross;
    return <>
      <PageIntro kicker="بازار ارز · نرخ آزاد" title={isUsd ? "دلار آمریکا" : "یورو"} description="آخرین قیمت، تغییر روزانه و مقایسه با ارزهای مهم؛ همه براساس داده واقعی بازار." icon={Banknote} />
      <div className="mb-4 mt-3 flex justify-end"><Link href={isUsd ? "/currencies/eur" : "/currencies/usd"} className="section-link">مشاهده {isUsd ? "یورو" : "دلار"}<ArrowUpLeft size={14}/></Link></div>
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7"><AssetHero asset={asset} title={isUsd ? "دلار آزاد" : "یورو آزاد"} detail="هر واحد / تومان" kind={code}/></div>
        <div className="lg:col-span-5"><DailyReading asset={asset}/><div className="mt-4"><TradingFacts asset={asset}/></div></div>
        <div className="lg:col-span-7"><DailyRange price={asset?.price ?? null} low={asset?.low ?? null} high={asset?.high ?? null}/></div>
        <div className="lg:col-span-5"><section className="surface h-full p-5 sm:p-6"><div className="section-head"><h2><ArrowLeftRight size={16} className="text-[var(--gold)]"/>نسبت برابری بازار داخلی</h2></div><p className="numeric mt-6 text-3xl font-black text-[var(--gold-soft)]">{displayCross === null ? "—" : new Intl.NumberFormat("fa-IR-u-nu-latn", {minimumFractionDigits:4,maximumFractionDigits:4}).format(displayCross)}</p><p className="mt-2 text-xs text-[var(--muted)]">{isUsd ? "یورو به‌ازای یک دلار" : "دلار به‌ازای یک یورو"}</p><p className="mt-6 border-t border-[var(--border-soft)] pt-4 text-[11px] leading-7 text-[var(--muted)]">از تقسیم قیمت‌های دو ارز در بازار ایران به‌دست می‌آید؛ نرخ جهانی فارکس نیست. در صورت ناسازگاری زمان یا کیفیت داده نمایش داده نمی‌شود.</p></section></div>
        <div className="lg:col-span-12"><CurrencyLedger data={data}/></div>
      </div>
      <p className="market-note"><Info size={16} className="mt-1 shrink-0 text-[var(--gold)]"/>نوسان و بازه قیمت به آخرین روز گزارش‌شده تعلق دارند. از یک پاسخ API، روند تاریخی یا سیگنال قطعی ساخته نمی‌شود.</p>
      <section className="calculator-section" aria-label="مبدل ارز"><div className="calculator-section-header"><div><p className="text-xs text-[var(--gold)]">ابزار محاسبه</p><h2>تبدیل {isUsd ? "دلار" : "یورو"} به تومان و سایر دارایی‌ها</h2><p>مقصد و مبدأ را می‌توانید به هر نماد دیگری تغییر دهید.</p></div><Link href="/convert" className="section-link">مبدل کامل <ArrowUpLeft size={14}/></Link></div><MarketConverter snapshot={data} compact initialFrom={isUsd ? "USD" : "EUR"} initialTo="IRT" /></section>
    </>;
  }}</MarketLayout>;
}
