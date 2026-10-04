"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Logo } from "@/components/branding/Logo";
import { ActionVerdict } from "@/components/analysis/ActionVerdict";
import { BubbleCard } from "@/components/dashboard/BubbleCard";
import { CoinGrid } from "@/components/dashboard/CoinGrid";
import { CurrencyCard } from "@/components/dashboard/CurrencyCard";
import { DailyRange } from "@/components/dashboard/DailyRange";
import { DataHealth } from "@/components/dashboard/DataHealth";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { GoldPriceCard } from "@/components/dashboard/GoldPriceCard";
import { MarketOverview } from "@/components/dashboard/MarketOverview";
import { OunceCard } from "@/components/dashboard/OunceCard";
import { UpdateStatus } from "@/components/dashboard/UpdateStatus";
import { NotificationButton } from "@/components/pwa/NotificationButton";
import { OfflineIndicator } from "@/components/pwa/OfflineIndicator";
import { useMarketData } from "@/hooks/useMarketData";
import type { MarketSnapshot } from "@/lib/market/types";
import { cn } from "@/lib/utils";

export function DashboardClient({ initialData }: { initialData?: MarketSnapshot }) {
  const query = useMarketData(initialData);
  const data = query.data;

  if (!data && query.isPending) return <DashboardSkeleton />;

  if (!data) {
    return (
      <main className="mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col justify-center px-4 py-10 text-center">
        <Logo />
        <div className="surface mt-8 p-6">
          <AlertCircle className="mx-auto size-8 text-[var(--warning)]" aria-hidden="true" />
          <h1 className="mt-4 text-lg font-bold">داده بازار در دسترس نیست</h1>
          <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
            ارتباط با منبع بازار برقرار نشد یا پاسخ معتبر نبود. اطلاعات ساختگی نمایش داده نمی‌شود.
          </p>
          <button
            type="button"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gold)] px-5 text-sm font-bold text-[#17120a] transition active:translate-y-px disabled:opacity-60"
          >
            <RefreshCw
              className={cn("size-4", query.isFetching && "animate-spin")}
              aria-hidden="true"
            />
            تلاش مجدد
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 pb-12 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-[var(--border-soft)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Logo />
          <div className="mt-3">
            <UpdateStatus
              generatedAt={data.generatedAt}
              generatedAtJalali={data.generatedAtJalali}
              hasStaleData={data.health.hasStaleData}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <NotificationButton />
          <button
            type="button"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
            className="inline-flex min-h-10 w-fit items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-bold text-[var(--text)] transition hover:bg-[var(--surface-2)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="بروزرسانی داده بازار"
          >
            <RefreshCw
              className={cn("size-3.5", query.isFetching && "animate-spin")}
              aria-hidden="true"
            />
            {query.isFetching ? "در حال بروزرسانی" : "بروزرسانی"}
          </button>
        </div>
      </header>

      <div className="mt-4">
        <OfflineIndicator />
        {query.isError ? (
          <div
            className="mb-4 flex items-start gap-2 rounded-xl border border-[var(--warning)]/30 bg-[var(--warning)]/10 p-3 text-xs leading-6 text-[var(--muted)]"
            role="status"
          >
            <AlertCircle
              className="mt-1 size-4 shrink-0 text-[var(--warning)]"
              aria-hidden="true"
            />
            بروزرسانی جدید ناموفق بود؛ آخرین داده موجود همچنان نمایش داده می‌شود.
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-12">
          <ActionVerdict opportunity={data.opportunity} />
        </div>

        <div className="lg:col-span-6">
          <GoldPriceCard asset={data.gold18} />
        </div>
        <div className="sm:grid sm:grid-cols-2 sm:gap-4 lg:col-span-6 max-sm:space-y-4">
          <CurrencyCard asset={data.usd} />
          <OunceCard asset={data.ounce} />
        </div>

        <div className="lg:col-span-4">
          <BubbleCard analysis={data.bubbleAnalysis} />
        </div>
        <div className="lg:col-span-4">
          <DataHealth
            confidence={data.health.confidence}
            warnings={data.health.warnings}
            hasStaleData={data.health.hasStaleData}
          />
        </div>
        <div className="lg:col-span-4">
          <DailyRange
            price={data.gold18?.price ?? null}
            low={data.gold18?.low ?? null}
            high={data.gold18?.high ?? null}
          />
        </div>

        <div className="lg:col-span-6">
          <CoinGrid coins={data.coins} />
        </div>
        <div className="lg:col-span-6">
          <MarketOverview
            transfer={data.meltedGoldTransfer}
            wholesale={data.meltedGoldWholesale}
            cash={data.meltedGoldCash}
            mesghal={data.marketMesghal}
          />
        </div>
      </div>

      <footer className="mt-8 border-t border-[var(--border-soft)] pt-5 text-[10px] leading-6 text-[var(--muted)]">
        <p>
          اطلاعات و تحلیل‌های دیدبان طلا صرفاً برای بررسی بازار ارائه می‌شوند و توصیه قطعی برای خرید
          یا فروش نیستند. تصمیم‌گیری مالی بر عهده کاربر است.
        </p>
        <p className="mt-2">
          داده‌ها از منبع عمومی بازار دریافت می‌شوند؛ تاریخچه ۷/۳۰/۹۰ روزه در نسخه فعلی ساخته یا
          شبیه‌سازی نمی‌شود.
        </p>
      </footer>
    </main>
  );
}
