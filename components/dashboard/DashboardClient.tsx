"use client";

import Link from "next/link";
import { ArrowUpLeft, Gem } from "lucide-react";
import { ActionVerdict } from "@/components/analysis/ActionVerdict";
import { BubbleCard } from "@/components/dashboard/BubbleCard";
import { CoinGrid } from "@/components/dashboard/CoinGrid";
import { CurrencyCard } from "@/components/dashboard/CurrencyCard";
import { DailyRange } from "@/components/dashboard/DailyRange";
import { DataHealth } from "@/components/dashboard/DataHealth";
import { GoldPriceCard } from "@/components/dashboard/GoldPriceCard";
import { MarketDiscover } from "@/components/dashboard/MarketDiscover";
import { MarketOverview } from "@/components/dashboard/MarketOverview";
import { MarketPulse } from "@/components/dashboard/MarketPulse";
import { OunceCard } from "@/components/dashboard/OunceCard";
import { MarketLayout } from "@/components/layout/MarketLayout";
import { PageIntro } from "@/components/layout/PageIntro";
import { MarketConverter } from "@/components/converter/MarketConverter";
import { Amount } from "@/components/ui/Amount";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import type { MarketSnapshot } from "@/lib/market/types";

export function DashboardClient({ initialData }: { initialData?: MarketSnapshot }) {
  return <MarketLayout initialData={initialData}>{data => <>
    <PageIntro kicker="صفحه اصلی · تحلیل بازار" title="رصد قیمت طلا" description="نرخ روز، حباب آبشده و فرصت‌های بازار بر اساس داده ثبت‌شده؛ بدون نمودار و پیش‌بینی ساختگی." icon={Gem} />
    <div className="mt-5 grid gap-4 lg:grid-cols-12">
      <div className="lg:col-span-8"><ActionVerdict opportunity={data.opportunity}/></div>
      <div className="lg:col-span-4"><GoldPriceCard asset={data.gold18}/></div>
      <div className="sm:grid sm:grid-cols-2 sm:gap-4 lg:col-span-7 max-sm:space-y-4"><CurrencyCard asset={data.usd} title="دلار آزاد" href="/currencies/usd" /><CurrencyCard asset={data.eur} title="یورو آزاد" href="/currencies/eur" /></div>
      <div className="lg:col-span-5"><BubbleCard analysis={data.bubbleAnalysis}/></div>
      <div className="lg:col-span-6"><DailyRange price={data.gold18?.price ?? null} low={data.gold18?.low ?? null} high={data.gold18?.high ?? null}/></div>
      <div className="lg:col-span-6"><MarketPulse data={data}/></div>
      <div className="lg:col-span-6"><CoinGrid coins={data.coins}/></div>
      <div className="lg:col-span-6"><MarketOverview transfer={data.meltedGoldTransfer} wholesale={data.meltedGoldWholesale} cash={data.meltedGoldCash} mesghal={data.marketMesghal}/></div>
      <div className="lg:col-span-6"><OunceCard asset={data.ounce}/></div>
      <div className="lg:col-span-6"><section className="surface h-full p-5 sm:p-6"><div className="section-head"><h2><Gem className="size-4 text-[var(--gold)]"/>طلای ۲۴ عیار</h2><Link href="/convert" className="section-link">محاسبه ارزش <ArrowUpLeft size={13}/></Link></div><p className="mt-2 text-xs text-[var(--muted)]">هر گرم، تومان</p><Amount value={data.gold24?.price} className="mt-6 text-2xl font-black"/><div className="mt-4"><PriceMovement change={data.gold24?.change ?? null} percent={data.gold24?.changePercent ?? null}/></div>{data.gold24?.stale && <p className="mt-4 text-xs text-[var(--warning)]">این نرخ قدیمی است.</p>}</section></div>
      <div className="lg:col-span-12"><MarketDiscover data={data}/></div>
      <div className="lg:col-span-12"><DataHealth confidence={data.health.confidence} warnings={data.health.warnings} hasStaleData={data.health.hasStaleData}/></div>
    </div>
    <section className="calculator-section" aria-labelledby="gold-calc-heading"><div className="calculator-section-header"><div><p className="text-xs text-[var(--gold)]">ابزار محاسبه</p><h2 id="gold-calc-heading">محاسبه ارزش طلا و تبدیل واحدها</h2><p>از گرم طلای ۱۸ عیار به تومان یا هر دارایی دیگر تبدیل کنید.</p></div><Link href="/convert" className="section-link">مبدل کامل <ArrowUpLeft size={14}/></Link></div><MarketConverter snapshot={data} compact initialFrom="GOLD18" initialTo="IRT"/></section>
  </>}</MarketLayout>;
}
