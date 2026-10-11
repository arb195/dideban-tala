import type { Metadata } from "next";
import { CurrencyPageClient } from "@/components/markets/CurrencyPageClient";
import { getMarketSnapshot } from "@/lib/market/provider";
import type { MarketSnapshot } from "@/lib/market/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "تحلیل دلار آزاد | دیدبان طلا", description: "قیمت دلار آزاد، تغییرات روز، دامنه نوسان و مقایسه ارزها" };

export default async function DollarPage() {
  let initialData: MarketSnapshot | undefined;
  try { initialData = await getMarketSnapshot(); }
  catch (error) { console.error("Dollar initial fetch failed", error); }
  return <CurrencyPageClient code="usd" initialData={initialData} />;
}
