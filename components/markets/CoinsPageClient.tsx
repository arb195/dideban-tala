"use client";

import Link from "next/link";
import { Coins, Info, Scale, ShieldCheck } from "lucide-react";
import { AssetTileHero } from "@/components/markets/AssetTileHero";
import { CoinBubble } from "@/components/markets/AssetPageClient";
import { CalculatorSection } from "@/components/markets/CalculatorSection";
import { BackLink } from "@/components/layout/BackLink";
import { DailyReading } from "@/components/markets/DailyReading";
import { DailyRange } from "@/components/dashboard/DailyRange";
import { MarketLayout } from "@/components/layout/MarketLayout";
import { Amount } from "@/components/ui/Amount";
import { calculateCoinPremium } from "@/lib/analysis/market-insights";
import { formatSignedPercent } from "@/lib/formatters";
import { ASSET_VISUALS } from "@/lib/market/asset-visuals";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

type CoinRow = { name: string; href: string; coin: MarketAsset | null | undefined; bubble: MarketAsset | null | undefined };

export function CoinsPageClient({ initialData }: { initialData?: MarketSnapshot }) {
  return <MarketLayout initialData={initialData}>{data => {
    const rows: CoinRow[] = [
      {name:"سکه امامی",href:ASSET_VISUALS.EMAMI.href,coin:data.coins.emami,bubble:data.coins.emamiBubble},
      {name:"سکه بهار آزادی",href:ASSET_VISUALS.BAHAR.href,coin:data.coins.bahar,bubble:data.coins.baharBubble},
      {name:"نیم‌سکه",href:ASSET_VISUALS.HALF.href,coin:data.coins.half,bubble:data.coins.halfBubble},
      {name:"ربع‌سکه",href:ASSET_VISUALS.QUARTER.href,coin:data.coins.quarter,bubble:data.coins.quarterBubble},
      {name:"سکه گرمی",href:ASSET_VISUALS.GERAMI.href,coin:data.coins.gerami,bubble:data.coins.geramiBubble}
    ];
    const valid = rows.map(row => ({...row, premium:calculateCoinPremium(row.coin,row.bubble)})).filter((row): row is CoinRow & {premium:NonNullable<ReturnType<typeof calculateCoinPremium>>} => row.premium !== null);
    const ranked = [...valid].sort((a,b) => a.premium.percent-b.premium.percent);
    const maxAbs = Math.max(1,...valid.map(row => Math.abs(row.premium.percent)));
    return <>
      <BackLink />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7"><AssetTileHero asset={data.coins.emami ?? null} visual={ASSET_VISUALS.EMAMI} title="سکه امامی" per="هر قطعه"/></div>
        <div className="lg:col-span-5"><CoinBubble id="EMAMI" snapshot={data}/></div>
        <div className="lg:col-span-6"><DailyRange price={data.coins.emami?.price ?? null} low={data.coins.emami?.low ?? null} high={data.coins.emami?.high ?? null}/></div>
        <div className="lg:col-span-6"><DailyReading asset={data.coins.emami ?? null}/></div>
        <div className="lg:col-span-12"><section className="surface p-5 sm:p-6"><div className="section-head"><h2><Coins size={16} className="text-[var(--gold)]"/>تابلوی مقایسه سکه‌ها</h2><span className="text-[11.5px] text-[var(--muted)]">قیمت و حباب / تومان</span></div><p className="mt-3 text-[11.5px] text-[var(--muted)] sm:hidden">برای دیدن همه ستون‌ها، جدول را به چپ بکشید.</p><div className="coin-table-wrap mt-3 sm:mt-5" tabIndex={0} aria-label="جدول مقایسه سکه‌ها، قابل پیمایش افقی"><table className="coin-table"><thead><tr><th scope="col">نوع سکه</th><th scope="col">قیمت بازار</th><th scope="col">حباب اعلام‌شده</th><th scope="col">درصد حباب</th><th scope="col">نمای نسبی حباب</th></tr></thead><tbody>{rows.map(row => {const premium=calculateCoinPremium(row.coin,row.bubble);const b=row.bubble;return <tr key={row.name}><th scope="row">{row.href === "/coins" ? row.name : <Link href={row.href} className="table-link">{row.name}</Link>}{row.coin?.stale || b?.stale || row.coin?.quality.length || b?.quality.length ? <span className="mt-1 block text-[11.5px] font-normal text-[var(--warning)]">هشدار کیفیت نرخ</span> : null}</th><td><Amount value={row.coin?.price} className="font-bold"/></td><td><Amount value={b?.price} signed className="font-semibold"/></td><td className="numeric font-bold text-[var(--gold-soft)]">{formatSignedPercent(premium?.percent)}</td><td><div className="coin-bubble-track" title={premium ? `حباب ${formatSignedPercent(premium.percent)}` : "داده کافی نیست"}>{premium && <span className={`bar-grow ${premium.percent < 0 ? "coin-bubble-negative" : "coin-bubble-fill"}`} style={{width:`${Math.abs(premium.percent)/maxAbs*100}%`}}/>}</div></td></tr>})}</tbody></table></div></section></div>
        <div className="lg:col-span-7"><section className="surface h-full p-5 sm:p-6"><div className="section-head"><h2><Scale size={16} className="text-[var(--gold)]"/>رتبه‌بندی درصد حباب</h2></div><p className="section-description">از کمترین تا بیشترین؛ فقط نرخ‌های قابل اتکا</p><div className="mt-4 divide-y divide-[var(--border-soft)]">{ranked.length ? ranked.map((row,index)=><div key={row.name} className="flex items-center justify-between gap-3 py-3"><div className="flex items-center gap-3"><span className="numeric text-[12.5px] text-[var(--muted)]">{String(index+1).padStart(2,"0")}</span><span className="text-xs font-bold">{row.name}</span></div><span className="numeric text-xs font-black text-[var(--gold-soft)]">{formatSignedPercent(row.premium.percent)}</span></div>) : <p className="py-4 text-xs text-[var(--warning)]">نرخ معتبر کافی برای رتبه‌بندی موجود نیست.</p>}</div></section></div>
        <div className="lg:col-span-5"><section className="surface h-full p-5 sm:p-6"><div className="section-head"><h2><ShieldCheck size={16} className="text-[var(--gold)]"/>اعتبار محاسبات</h2></div><p className="numeric mt-7 text-3xl font-black text-[var(--gold-soft)]">{valid.length} <span className="text-sm text-[var(--muted)]">از {rows.length}</span></p><p className="mt-4 text-xs leading-8 text-[var(--muted)]">جفت قیمت و حباب معتبر برای مقایسه. داده‌های قدیمی، هشدار‌دار یا با اختلاف زمانی زیاد در درصد حباب استفاده نمی‌شوند.</p></section></div>
      </div>
      <p className="market-note"><Info size={16} className="mt-1 shrink-0 text-[var(--gold)]"/>مبلغ حباب مستقیماً از API می‌آید. درصد حباب از تقسیم حباب بر ارزش بدون حباب محاسبه شده و مبنای قطعی تصمیم سرمایه‌گذاری نیست.</p>
      <CalculatorSection snapshot={data} from="EMAMI" title="محاسبه ارزش سکه"/>
    </>;
  }}</MarketLayout>;
}
