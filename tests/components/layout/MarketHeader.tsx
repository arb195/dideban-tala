"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, RefreshCw, X } from "lucide-react";
import { Logo } from "@/components/branding/Logo";
import { MarketNavigation } from "@/components/layout/MarketNavigation";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { UpdateStatus } from "@/components/dashboard/UpdateStatus";
import { NotificationButton } from "@/components/pwa/NotificationButton";
import { cn } from "@/lib/utils";
import type { MarketSnapshot } from "@/lib/market/types";

export function MarketHeader({ data, fetching, onRefresh }: {data: MarketSnapshot;fetching: boolean;onRefresh: () => void}) {
  const [open, setOpen] = useState(false);
  return <header className="market-header">
    <div className="market-masthead">
      <Link href="/" aria-label="دیدبان طلا، صفحه اصلی"><Logo /></Link>
      <div className="market-header-actions">
        <div className="hidden sm:block"><UpdateStatus generatedAt={data.generatedAt} generatedAtJalali={data.generatedAtJalali} hasStaleData={data.health.hasStaleData} /></div>
        <ThemeSwitch />
        <NotificationButton />
        <button type="button" onClick={onRefresh} disabled={fetching} className="market-action-button" aria-label="بروزرسانی داده بازار">
          <RefreshCw className={cn("size-4", fetching && "animate-spin")} aria-hidden="true" />
          <span className="hidden sm:inline">{fetching ? "در حال دریافت" : "بروزرسانی"}</span>
        </button>
        <button type="button" className="market-action-button market-mobile-toggle" aria-label={open ? "بستن منو" : "باز کردن منو"} aria-expanded={open} aria-controls="mobile-market-nav" onClick={() => setOpen(!open)}>
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </div>
    <div className="market-desktop-nav"><MarketNavigation /></div>
    {open && <div id="mobile-market-nav" className="market-mobile-nav"><MarketNavigation onNavigate={() => setOpen(false)} /></div>}
    <div className="block border-t border-[var(--border-soft)] py-2 text-[11px] text-[var(--muted)] sm:hidden">
      <UpdateStatus generatedAt={data.generatedAt} generatedAtJalali={data.generatedAtJalali} hasStaleData={data.health.hasStaleData} />
    </div>
  </header>;
}
