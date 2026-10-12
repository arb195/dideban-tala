"use client";

import Link from "next/link";
import { ArrowUpLeft, Coins, Info, Scale, ShieldCheck } from "lucide-react";
import { AssetHero } from "@/components/markets/AssetHero";
import { PageIntro } from "@/components/layout/PageIntro";
import { MarketConverter } from "@/components/converter/MarketConverter";
import { DailyReading } from "@/components/markets/DailyReading";
import { DailyRange } from "@/components/dashboard/DailyRange";
import { MarketLayout } from "@/components/layout/MarketLayout";
import { Amount } from "@/components/ui/Amount";
import { calculateCoinPremium } from "@/lib/analysis/market-insights";
import { formatSignedPercent } from "@/lib/formatters";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

type CoinRow = { name: string; coin: MarketAsset | null | undefined; bubble: MarketAsset | null | undefined };

export function CoinsPageClient({ initialData }: { initialData?: MarketSnapshot }) {
  return <MarketLayout initialData={initialData}>{data => {
    const rows: CoinRow[] = [
      {name:"سکه امامی",coin:data.coins.emami,bubble:data.coins.emamiBubble},
      {name:"سکه بهار آزادی",coin:data.coins.bahar,bubble:data.coins.baharBubble},
      {name:"نیم‌سکه",coin:data.coins.half,bubble:data.coins.halfBubble},
      {name:"ربع‌سکه",coin:data.coins.quarter,bubble:data.coins.quarterBubble},
      {name:"سکه گرمی",coin:data.coins.gerami,bubble:data.coins.geramiBubble}
    ];
    const valid = rows.map(row => ({...row, premium:calculateCoinPremium(row.coin,row.bubble)})).filter((row): row is CoinRow & {premium:NonNullable<ReturnType<typeof calculateCoinPremium>>} => row.premium !== null);
    const ranked = [...valid].sort((a,b) => a.premium.percent-b.premium.percent);
    const maxAbs = Math.max(1,...valid.map(row => Math.abs(row.premium.percent)));
    const emami = calculateCoinPremium(data.coins.emami,data.coins.emamiBubble);
    return <>
      <PageIntro kicker="بازار سکه · مقایسه حباب" title="قیمت سکه و حباب آن" description="مقایسه پنج نوع سکه، ارزش بدون حباب و اختلاف قیمت اعلام‌شده توسط منبع." icon={Coins} />
      <div className="stagger mt-5 grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7"><AssetHero asset={data.coins.emami ?? null} title="سکه امامی" detail="هر قطعه / تومان" kind="coin"/></div>
        <div className="lg:col-span-5"><section className="surface h-full p-5 sm:p-6"><div className="section-head"><h2>حباب سکه امامی</h2><span className="text-[11.5px] text-[var(--muted)]">بر اساس نرخ منبع</span></div><Amount value={data.coins.emamiBubble?.price} signed className="mt-7 text-2xl font-black"/><p className="numeric mt-3 text-lg font-bold text-[var(--gold-soft)]">{formatSignedPercent(emami?.percent)}</p><div className="mt-8 border-t border-[var(--border-soft)] pt-4"><p className="text-xs text-[var(--muted)]">ارزش بدون حباب (تقریبی)</p><Amount value={emami?.theoreticalPrice} className="mt-2 text-lg font-bold"/>{!emami && <p className="mt-3 text-[12.5px] text-[var(--warning)]">داده کافی و معتبر برای محاسبه درصد وجود ندارد.</p>}</div></section></div>
        <div className="lg:col-span-6"><DailyRange price={data.coins.emami?.price ?? null} low={data.coins.emami?.low ?? null} high={data.coins.emami?.high ?? null}/></div>
        <div className="lg:col-span-6"><DailyReading asset={data.coins.emami ?? null}/></div>
        <div className="lg:col-span-12"><section className="surface p-5 sm:p-6"><div className="section-head"><h2><Coins size={16} className="text-[var(--gold)]"/>تابلوی مقایسه سکه‌ها</h2><span className="text-[11.5px] text-[var(--muted)]">قیمت و حباب / تومان</span></div><p className="mt-3 text-[11.5px] text-[var(--muted)] sm:hidden">برای دیدن همه ستون‌ها، جدول را به چپ بکشید.</p><div className="coin-table-wrap mt-3 sm:mt-5" tabIndex={0} aria-label="جدول مقایسه سکه‌ها، قابل پیمایش افقی"><table className="coin-table"><thead><tr><th scope="col">نوع سکه</th><th scope="col">قیمت بازار</th><th scope="col">حباب اعلام‌شده</th><th scope="col">درصد حباب</th><th scope="col">نمای نسبی حباب</th></tr></thead><tbody>{rows.map(row => {const premium=calculateCoinPremium(row.coin,row.bubble);const b=row.bubble;return <tr key={row.name}><th scope="row">{row.name}{row.coin?.stale || b?.stale || row.coin?.quality.length || b?.quality.length ? <span className="mt-1 block text-[11.5px] font-normal text-[var(--warning)]">هشدار کیفیت نرخ</span> : null}</th><td><Amount value={row.coin?.price} className="font-bold"/></td><td><Amount value={b?.price} signed className="font-semibold"/></td><td className="numeric font-bold text-[var(--gold-soft)]">{formatSignedPercent(premium?.percent)}</td><td><div className="coin-bubble-track" title={premium ? `حباب ${formatSignedPercent(premium.percent)}` : "داده کافی نیست"}>{premium && <span className={`bar-grow ${premium.percent < 0 ? "coin-bubble-negative" : "coin-bubble-fill"}`} style={{width:`${Math.abs(premium.percent)/maxAbs*100}%`}}/>}</div></td></tr>})}</tbody></table></div></section></div>
        <div className="lg:col-span-7"><section className="surface h-full p-5 sm:p-6"><div className="section-head"><h2><Scale size={16} className="text-[var(--gold)]"/>رتبه‌بندی درصد حباب</h2></div><p className="section-description">از کمترین تا بیشترین؛ فقط نرخ‌های قابل اتکا</p><div className="mt-4 divide-y divide-[var(--border-soft)]">{ranked.length ? ranked.map((row,index)=><div key={row.name} className="flex items-center justify-between gap-3 py-3"><div className="flex items-center gap-3"><span className="numeric text-[12.5px] text-[var(--muted)]">{String(index+1).padStart(2,"0")}</span><span className="text-xs font-bold">{row.name}</span></div><span className="numeric text-xs font-black text-[var(--gold-soft)]">{formatSignedPercent(row.premium.percent)}</span></div>) : <p className="py-4 text-xs text-[var(--warning)]">نرخ معتبر کافی برای رتبه‌بندی موجود نیست.</p>}</div></section></div>
        <div className="lg:col-span-5"><section className="surface h-full p-5 sm:p-6"><div className="section-head"><h2><ShieldCheck size={16} className="text-[var(--gold)]"/>اعتبار محاسبات</h2></div><p className="numeric mt-7 text-3xl font-black text-[var(--gold-soft)]">{valid.length} <span className="text-sm text-[var(--muted)]">از {rows.length}</span></p><p className="mt-4 text-xs leading-8 text-[var(--muted)]">جفت قیمت و حباب معتبر برای مقایسه. داده‌های قدیمی، هشدار‌دار یا با اختلاف زمانی زیاد در درصد حباب استفاده نمی‌شوند.</p></section></div>
      </div>
      <p className="market-note"><Info size={16} className="mt-1 shrink-0 text-[var(--gold)]"/>مبلغ حباب مستقیماً از API می‌آید. درصد حباب از تقسیم حباب بر ارزش بدون حباب محاسبه شده و مبنای قطعی تصمیم سرمایه‌گذاری نیست.</p>
      <section className="calculator-section" aria-label="مبدل سکه"><div className="calculator-section-header"><div><h2>محاسبه ارزش سکه</h2><p>تبدیل هر قطعه سکه به تومان، طلا، ارز و سایر نمادها.</p></div><Link href="/convert" className="section-link">مبدل کامل <ArrowUpLeft size={14}/></Link></div><MarketConverter snapshot={data} compact initialFrom="EMAMI" initialTo="IRT"/></section>
    </>;
  }}</MarketLayout>;
}
