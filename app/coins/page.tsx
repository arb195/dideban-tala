import type { Metadata } from "next";
import { CoinsPageClient } from "@/components/markets/CoinsPageClient";
import { getMarketSnapshot } from "@/lib/market/provider";
import type { MarketSnapshot } from "@/lib/market/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "تحلیل سکه و حباب | دیدبان طلا", description: "قیمت و حباب سکه امامی، بهار آزادی، نیم، ربع و گرمی و مقایسه درصد حباب آنها" };

export default async function CoinsPage() {
  let initialData: MarketSnapshot | undefined;
  try { initialData = await getMarketSnapshot(); }
  catch (error) { console.error("Coin initial fetch failed", error); }
  return <CoinsPageClient initialData={initialData} />;
}
