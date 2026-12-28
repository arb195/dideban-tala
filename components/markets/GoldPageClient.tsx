"use client";

import Link from "next/link";
import { ArrowUpLeft, Globe2, ShieldCheck } from "lucide-react";
import { ActionVerdict } from "@/components/analysis/ActionVerdict";
import { BubbleCard } from "@/components/dashboard/BubbleCard";
import { DailyRange } from "@/components/dashboard/DailyRange";
import { DataHealth } from "@/components/dashboard/DataHealth";
import { MarketPulse } from "@/components/dashboard/MarketPulse";
import { PriceMovement } from "@/components/dashboard/PriceMovement";
import { BackLink } from "@/components/layout/BackLink";
import { GroupTitle } from "@/components/layout/GroupTitle";
import { MarketLayout } from "@/components/layout/MarketLayout";
import { AssetTileHero } from "@/components/markets/AssetTileHero";
import { CalculatorSection } from "@/components/markets/CalculatorSection";
import { PriceTile } from "@/components/tiles/PriceTile";
import { Amount } from "@/components/ui/Amount";
import { ASSET_VISUALS } from "@/lib/market/asset-visuals";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

function Gold24Card({ asset }: { asset: MarketAsset | null }) {
  return (
    <section className="surface h-full p-5" aria-labelledby="gold24-title">
      <div className="section-head"><h2 id="gold24-title">طلای ۲۴ عیار</h2><span className="text-xs text-[var(--muted)]">هر گرم</span></div>
      <Amount value={asset?.price} className="mt-4 text-2xl font-black" />
      <div className="mt-2"><PriceMovement change={asset?.change ?? null} percent={asset?.changePercent ?? null} /></div>
      {asset?.stale ? <p className="mt-3 text-xs text-[var(--warning)]">این نرخ قدیمی است.</p> : null}
    </section>
  );
}

export function GoldPageClient({ initialData }: { initialData?: MarketSnapshot }) {
  const visual = ASSET_VISUALS.GOLD18;
  return (
    <MarketLayout initialData={initialData}>
      {(data) => (
        <>
          <BackLink />
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <AssetTileHero asset={data.gold18} visual={visual} title={visual.name} per={visual.per} />
            </div>
            <div id="verdict" className="scroll-mt-32 lg:col-span-7"><ActionVerdict opportunity={data.opportunity} /></div>
            <div className="lg:col-span-5"><BubbleCard analysis={data.bubbleAnalysis} /></div>
            <div className="lg:col-span-7">
              <DailyRange price={data.gold18?.price ?? null} low={data.gold18?.low ?? null} high={data.gold18?.high ?? null} title="جایگاه طلای ۱۸ عیار در دامنه روز" />
            </div>
          </div>

          <GroupTitle title="نرخ‌های مرتبط" description="قیمت‌هایی که ارزش طلای داخل از روی آن‌ها سنجیده می‌شود" icon={Globe2} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Gold24Card asset={data.gold24} />
            <PriceTile id="MESGHAL" snapshot={data} />
            <PriceTile id="OUNCE" snapshot={data} />
            <PriceTile id="USD" snapshot={data} />
          </div>
          <p className="mt-3 text-left">
            <Link href="/melted" className="section-link">همه نرخ‌های آبشده <ArrowUpLeft size={14} /></Link>
          </p>

          <CalculatorSection snapshot={data} from="GOLD18" title="محاسبه ارزش طلا" showInvoice />

          <GroupTitle title="نبض بازار و اعتبار داده" description="تغییرات امروز و سلامت ورودی‌های تحلیل" icon={ShieldCheck} />
          <div className="grid gap-4 lg:grid-cols-2">
            <MarketPulse data={data} />
            <DataHealth confidence={data.health.confidence} warnings={data.health.warnings} hasStaleData={data.health.hasStaleData} />
          </div>
        </>
      )}
    </MarketLayout>
  );
}
