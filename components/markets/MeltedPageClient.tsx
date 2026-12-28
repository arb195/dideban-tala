"use client";

import { Globe2, Info } from "lucide-react";
import { BubbleCard } from "@/components/dashboard/BubbleCard";
import { MarketOverview } from "@/components/dashboard/MarketOverview";
import { BackLink } from "@/components/layout/BackLink";
import { GroupTitle } from "@/components/layout/GroupTitle";
import { MarketLayout } from "@/components/layout/MarketLayout";
import { AssetTileHero } from "@/components/markets/AssetTileHero";
import { CalculatorSection } from "@/components/markets/CalculatorSection";
import { PriceTile } from "@/components/tiles/PriceTile";
import { MELTED_VISUAL } from "@/lib/market/asset-visuals";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

/** Shows the same quote the bubble was calculated from, so the two numbers agree. */
function bubbleSource(data: MarketSnapshot): MarketAsset | null {
  switch (data.bubbleAnalysis?.marketSource) {
    case "GOLD_MESGHAL_IRR": return data.marketMesghal;
    case "GOLD_FUTURES": return data.meltedGoldCash;
    default: return data.meltedGoldTransfer;
  }
}

export function MeltedPageClient({ initialData }: { initialData?: MarketSnapshot }) {
  return (
    <MarketLayout initialData={initialData}>
      {(data) => (
        <>
          <BackLink />
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <AssetTileHero asset={bubbleSource(data)} visual={MELTED_VISUAL} title="آبشده" per="هر مثقال" />
            </div>
            <div className="lg:col-span-5"><BubbleCard analysis={data.bubbleAnalysis} /></div>
            <div className="lg:col-span-12">
              <MarketOverview transfer={data.meltedGoldTransfer} wholesale={data.meltedGoldWholesale} cash={data.meltedGoldCash} mesghal={data.marketMesghal} />
            </div>
          </div>
          <GroupTitle title="ارزش جهانی از کجا می‌آید" description="اونس جهانی ضرب‌در دلار آزاد، تبدیل‌شده به مثقال" icon={Globe2} />
          <div className="grid gap-4 sm:grid-cols-2">
            <PriceTile id="OUNCE" snapshot={data} size="wide" />
            <PriceTile id="USD" snapshot={data} size="wide" />
          </div>
          <CalculatorSection snapshot={data} from="MESGHAL" title="محاسبه ارزش مثقال طلا" />
          <p className="market-note"><Info size={16} className="mt-1 shrink-0 text-[var(--gold)]" />حباب منفی یعنی آبشده ارزان‌تر از ارزش جهانی‌اش معامله می‌شود. این عدد به‌تنهایی مبنای قطعی خرید یا فروش نیست.</p>
        </>
      )}
    </MarketLayout>
  );
}
