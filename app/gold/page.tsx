import type { Metadata } from "next";
import { GoldPageClient } from "@/components/markets/GoldPageClient";
import { loadInitialSnapshot } from "@/lib/market/initial-snapshot";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "طلای ۱۸ عیار و پیشنهاد خرید و فروش | دیدبان طلا",
  description: "قیمت امروز طلای ۱۸ و ۲۴ عیار، حباب آبشده، امتیاز فرصت و دلیل پیشنهاد خرید یا فروش"
};

export default async function GoldPage() {
  return <GoldPageClient initialData={await loadInitialSnapshot()} />;
}
