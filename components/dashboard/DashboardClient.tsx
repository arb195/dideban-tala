"use client";

import Link from "next/link";
import { ArrowLeftRight, ArrowUpLeft, Banknote, Coins, Gem, ShieldCheck, Globe2 } from "lucide-react";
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
import { GroupTitle } from "@/components/layout/GroupTitle";
import { MarketConverter } from "@/components/converter/MarketConverter";
import { Amount } from "@/components/ui/Amount";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

const JUMPS = [
  { href: "#fx", label: "ارز", Icon: Banknote },
  { href: "#coins", label: "سکه", Icon: Coins },
  { href: "#gold-more", label: "آبشده و اونس", Icon: Globe2 },
  { href: "#health", label: "اعتبار داده", Icon: ShieldCheck },
  { href: "#gold-calc", label: "محاسبه ارزش", Icon: ArrowLeftRight }
];

function Gold24Card({ asset }: { asset: MarketAsset | null }) {
  return <section className="surface card-link h-full p-5 sm:p-6" aria-labelledby="gold24-title">
    <Link href="/convert" className="card-link-overlay" aria-label="محاسبه ارزش طلای ۲۴ عیار در مبدل" />
    <div className="section-head"><h2 id="gold24-title"><Gem className="size-4 text-[var(--gold)]" aria-hidden="true"/>طلای ۲۴ عیار</h2><span className="card-link-cta text-[12.5px]" aria-hidden="true">محاسبه ارزش <ArrowUpLeft size={13}/></span></div>
    <p className="mt-1 text-xs text-[var(--muted)]">هر گرم، تومان</p>
    <Amount value={asset?.price} className="mt-5 text-2xl font-black"/>
    <div className="mt-3"><PriceMovement change={asset?.change ?? null} percent={asset?.changePercent ?? null}/></div>
    {asset?.stale && <p className="mt-4 text-xs text-[var(--warning)]">این نرخ قدیمی است.</p>}
  </section>;
}

export function DashboardClient({ initialData }: { initialData?: MarketSnapshot }) {
  return <MarketLayout initialData={initialData}>{(data: MarketSnapshot) => <>
    <PageIntro title="رصد قیمت طلا" description="نرخ روز، حباب آبشده و فرصت‌های بازار بر اساس داده ثبت‌شده؛ بدون نمودار و پیش‌بینی ساختگی." icon={Gem} />
    <nav className="jump-bar" aria-label="پرش به بخش‌های این صفحه">
      {JUMPS.map(({ href, label, Icon }) => <a key={href} href={href} className="jump-chip"><Icon size={14} aria-hidden="true" />{label}</a>)}
    </nav>

    <div className="stagger mt-5 grid gap-4 lg:grid-cols-12">
      <div className="lg:col-span-8"><ActionVerdict opportunity={data.opportunity}/></div>
      <div className="lg:col-span-4"><GoldPriceCard asset={data.gold18}/></div>
      <div className="lg:col-span-5"><BubbleCard analysis={data.bubbleAnalysis}/></div>
      <div className="lg:col-span-7"><DailyRange price={data.gold18?.price ?? null} low={data.gold18?.low ?? null} high={data.gold18?.high ?? null} title="جایگاه طلای ۱۸ عیار در دامنه روز"/></div>
    </div>

    <GroupTitle id="fx" title="بازار ارز" description="دلار و یورو آزاد، نبض روز و سایر ارزها" icon={Banknote} />
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6"><CurrencyCard asset={data.usd} title="دلار آزاد" href="/currencies/usd" /><CurrencyCard asset={data.eur} title="یورو آزاد" href="/currencies/eur" /></div>
      <div className="lg:col-span-6"><MarketPulse data={data}/></div>
      <div className="lg:col-span-12"><MarketDiscover data={data}/></div>
    </div>

    <GroupTitle id="coins" title="سکه" description="قیمت هر قطعه و حباب اعلام‌شده" icon={Coins} />
    <CoinGrid coins={data.coins}/>

    <GroupTitle id="gold-more" title="آبشده، طلای ۲۴ و اونس" description="نرخ‌های مرجع محاسبه حباب" icon={Globe2} />
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6"><Gold24Card asset={data.gold24}/><OunceCard asset={data.ounce}/></div>
      <div className="lg:col-span-6"><MarketOverview transfer={data.meltedGoldTransfer} wholesale={data.meltedGoldWholesale} cash={data.meltedGoldCash} mesghal={data.marketMesghal}/></div>
    </div>

    <GroupTitle id="health" title="اعتبار داده" description="تازگی و سلامت ورودی‌های تحلیل" icon={ShieldCheck} />
    <DataHealth confidence={data.health.confidence} warnings={data.health.warnings} hasStaleData={data.health.hasStaleData}/>

    <section id="gold-calc" className="calculator-section" aria-labelledby="gold-calc-heading"><div className="calculator-section-header"><div><h2 id="gold-calc-heading">محاسبه ارزش طلا و تبدیل واحدها</h2><p>از گرم طلای ۱۸ عیار به تومان یا هر دارایی دیگر تبدیل کنید.</p></div><Link href="/convert" className="section-link">مبدل کامل <ArrowUpLeft size={14}/></Link></div><MarketConverter snapshot={data} compact initialFrom="GOLD18" initialTo="IRT"/></section>
  </>}</MarketLayout>;
}
