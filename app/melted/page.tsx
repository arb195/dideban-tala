import type { Metadata } from "next";
import { MeltedPageClient } from "@/components/markets/MeltedPageClient";
import { loadInitialSnapshot } from "@/lib/market/initial-snapshot";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "قیمت آبشده و حباب آن | دیدبان طلا",
  description: "نرخ آبشده معاملاتی، عمده و نقدی، مثقال طلا و اختلاف آن با ارزش جهانی"
};

export default async function MeltedPage() {
  return <MeltedPageClient initialData={await loadInitialSnapshot()} />;
}
