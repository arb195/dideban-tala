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
  return <header className="market-header">
    <div className="market-masthead">
      <Link href="/" aria-label="دیدبان طلا، صفحه اصلی" className="logo-link rounded-2xl"><Logo /></Link>
      <div className="market-header-actions">
        <div className="hidden sm:block"><UpdateStatus generatedAt={data.generatedAt} generatedAtJalali={data.generatedAtJalali} hasStaleData={data.health.hasStaleData} /></div>
        <ThemeSwitch />
        <NotificationButton />
        <button type="button" onClick={onRefresh} disabled={fetching} className={cn("market-action-button", done && "refresh-done")} aria-label="بروزرسانی داده بازار" title="دریافت تازه‌ترین قیمت‌ها">
          {done ? <Check className="size-4" aria-hidden="true" /> : <RefreshCw className={cn("size-4", fetching && "animate-spin")} aria-hidden="true" />}
          <span className="hidden sm:inline" aria-live="polite">{fetching ? "در حال دریافت…" : done ? "به‌روز شد" : "بروزرسانی"}</span>
        </button>
      </div>
    </div>
    <div className="block border-t border-[var(--border-soft)] py-2 text-[12.5px] text-[var(--muted)] sm:hidden">
      <UpdateStatus generatedAt={data.generatedAt} generatedAtJalali={data.generatedAtJalali} hasStaleData={data.health.hasStaleData} />
    </div>
  </header>;
}
