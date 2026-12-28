"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Banknote, Calculator, Coins, Gem, LayoutGrid, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type NavLink = {
  href: string;
  label: string;
  short: string;
  Icon: LucideIcon;
  /** Path prefixes that belong to this section. */
  section: string[];
};

export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "همه قیمت‌ها", short: "خانه", Icon: LayoutGrid, section: [] },
  { href: "/gold", label: "طلا", short: "طلا", Icon: Gem, section: ["/gold", "/melted", "/ounce"] },
  { href: "/currencies/usd", label: "دلار و ارز", short: "ارز", Icon: Banknote, section: ["/currencies"] },
  { href: "/coins", label: "سکه و حباب", short: "سکه", Icon: Coins, section: ["/coins"] },
  { href: "/convert", label: "ماشین‌حساب", short: "حساب", Icon: Calculator, section: ["/convert"] }
];

export function isActiveSection({ href, section }: NavLink, pathname: string) {
  return pathname === href || section.some((prefix) => pathname.startsWith(prefix));
}

export function MarketNavigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="بخش‌های دیدبان" className="market-navigation">
      {NAV_LINKS.map((link) => {
        const { href, label, Icon } = link;
        const active = isActiveSection(link, pathname);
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
