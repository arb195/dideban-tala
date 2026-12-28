"use client";

import { HomeTiles } from "@/components/home/HomeTiles";
import { MarketLayout } from "@/components/layout/MarketLayout";
import { formatSnapshotDay } from "@/lib/formatters";
import type { MarketSnapshot } from "@/lib/market/types";

export function HomePageClient({ initialData }: { initialData?: MarketSnapshot }) {
  return (
    <MarketLayout initialData={initialData} tape={false}>
      {(data) => (
        <>
          <div className="home-head">
            <h1>قیمت‌های بازار</h1>
            <p>{formatSnapshotDay(data.generatedAt)}</p>
          </div>
          <HomeTiles snapshot={data} />
        </>
      )}
    </MarketLayout>
  );
}
