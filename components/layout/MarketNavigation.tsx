"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, Coins, Gem, Euro, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

export const NAV_LINKS = [
  { href: "/", label: "طلا و آبشده", short: "طلا", Icon: Gem },
  { href: "/currencies/usd", label: "دلار", short: "دلار", Icon: DollarSign },
  { href: "/currencies/eur", label: "یورو", short: "یورو", Icon: Euro },
  { href: "/coins", label: "سکه و حباب", short: "سکه", Icon: Coins },
  { href: "/convert", label: "مبدل", short: "مبدل", Icon: ArrowLeftRight }
];

export function MarketNavigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="بخش‌های دیدبان" className="market-navigation">
      {NAV_LINKS.map(({ href, label, Icon }) => {
        const active = pathname === href;
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={onNavigate}
            className={cn("market-nav-link", active && "market-nav-link-active")}>
            <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
