"use client";

import type { ReactNode } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Logo } from "@/components/branding/Logo";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { MarketHeader } from "@/components/layout/MarketHeader";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { MarketTape } from "@/components/dashboard/MarketTape";
import { OfflineIndicator } from "@/components/pwa/OfflineIndicator";
import { useMarketData } from "@/hooks/useMarketData";
import type { MarketSnapshot } from "@/lib/market/types";
import { cn } from "@/lib/utils";

export function MarketLayout({ initialData, children }: {initialData?: MarketSnapshot; children: (data: MarketSnapshot) => ReactNode}) {
  const query = useMarketData(initialData);
  const data = query.data;
  if (!data && query.isPending) return <DashboardSkeleton />;
  if (!data) return <main className="mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col justify-center px-4 py-10 text-center">
    <div className="flex items-center justify-between gap-4"><Logo /><ThemeSwitch /></div>
    <div className="surface mt-8 p-6"><AlertCircle className="mx-auto size-8 text-[var(--warning)]" aria-hidden="true" /><h1 className="mt-4 text-lg font-bold">داده بازار در دسترس نیست</h1><p className="mt-2 text-sm leading-7 text-[var(--muted)]">ارتباط با منبع بازار برقرار نشد یا پاسخ معتبر نبود. اطلاعات ساختگی نمایش داده نمی‌شود.</p><button type="button" onClick={() => query.refetch()} disabled={query.isFetching} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gold-fill)] px-5 text-sm font-bold text-[var(--on-gold)] disabled:opacity-60"><RefreshCw className={cn("size-4", query.isFetching && "animate-spin")} />تلاش مجدد</button></div>
  </main>;
  return <main id="main-content" className="market-shell">
    <a href="#market-body" className="skip-link">رفتن به محتوای اصلی</a>
    <MarketHeader data={data} fetching={query.isFetching} onRefresh={() => {void query.refetch();}} />
    <MarketTape data={data} />
    <div className="mt-4"><OfflineIndicator />{query.isError && <div role="status" className="mb-4 flex items-start gap-2 rounded-xl border border-[var(--warning)]/30 bg-[var(--warning)]/10 p-3 text-xs leading-6 text-[var(--muted)]"><AlertCircle className="mt-1 size-4 shrink-0 text-[var(--warning)]" aria-hidden="true" /> بروزرسانی ناموفق بود. آخرین داده دریافت‌شده نمایش داده می‌شود.</div>}</div>
    <div id="market-body">{children(data)}</div>
    <footer className="market-footer"><span>دیدبان طلا · رصد و تحلیل بازار</span><p>اطلاعات صرفاً برای آگاهی است و توصیه خرید یا فروش نیست. نمودارهای تاریخی بدون داده معتبر تولید نمی‌شوند.</p></footer>
  </main>;
}
