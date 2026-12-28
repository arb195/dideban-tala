"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActiveSection, NAV_LINKS } from "@/components/layout/MarketNavigation";

/** Thumb-reachable tab bar for phones (and the installed PWA). */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottom-nav" aria-label="ناوبری اصلی">
      {NAV_LINKS.map((link) => {
        const { href, short, Icon } = link;
        const active = isActiveSection(link, pathname);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}>
            <Icon size={20} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
            <span>{short}</span>
          </Link>
        );
      })}
    </nav>
  );
}
