"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, RefreshCw } from "lucide-react";
import { Logo } from "@/components/branding/Logo";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { UpdateStatus } from "@/components/dashboard/UpdateStatus";
import { NotificationButton } from "@/components/pwa/NotificationButton";
import { cn } from "@/lib/utils";
import type { MarketSnapshot } from "@/lib/market/types";

/** Acknowledges a finished manual refresh for a moment, then returns to idle. */
function useRefreshFeedback(fetching: boolean, failed: boolean) {
  const [done, setDone] = useState(false);
  const wasFetching = useRef(fetching);
  useEffect(() => {
    const finished = wasFetching.current && !fetching;
    wasFetching.current = fetching;
    if (!finished || failed) return;
    const show = window.setTimeout(() => setDone(true), 0);
    const hide = window.setTimeout(() => setDone(false), 1800);
    return () => { window.clearTimeout(show); window.clearTimeout(hide); };
  }, [fetching, failed]);
  return done;
}

export function MarketHeader({ data, fetching, failed = false, onRefresh }: { data: MarketSnapshot; fetching: boolean; failed?: boolean; onRefresh: () => void }) {
  const done = useRefreshFeedback(fetching, failed);
  const refreshLabel = fetching ? "در حال دریافت…" : done ? "به‌روز شد" : "بروزرسانی قیمت‌ها";
  return <header className="market-header">
    <div className="market-masthead">
      <Link href="/" aria-label="دیدبان طلا، صفحه اصلی" className="logo-link rounded-2xl"><Logo /></Link>
      <div className="header-tools">
        <UpdateStatus generatedAt={data.generatedAt} generatedAtJalali={data.generatedAtJalali} hasStaleData={data.health.hasStaleData} />
        <div className="toolbar" role="toolbar" aria-label="ابزارهای سایت">
          <button type="button" onClick={onRefresh} disabled={fetching} className={cn("icon-btn", done && "icon-btn-done")} data-tip={refreshLabel} aria-label={refreshLabel}>
            {done ? <Check className="size-[18px]" strokeWidth={2.2} aria-hidden="true" /> : <RefreshCw className={cn("size-[18px]", fetching && "animate-spin")} strokeWidth={1.9} aria-hidden="true" />}
          </button>
          <NotificationButton />
          <ThemeSwitch />
        </div>
      </div>
    </div>
  </header>;
}
