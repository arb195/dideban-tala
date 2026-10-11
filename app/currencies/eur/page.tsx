import type { Metadata } from "next";
import { CurrencyPageClient } from "@/components/markets/CurrencyPageClient";
import { getMarketSnapshot } from "@/lib/market/provider";
import type { MarketSnapshot } from "@/lib/market/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "تحلیل یورو آزاد | دیدبان طلا", description: "قیمت یورو آزاد، تغییرات روز، دامنه نوسان و برابری ضمنی دلار و یورو" };

export default async function EuroPage() {
  let initialData: MarketSnapshot | undefined;
  try { initialData = await getMarketSnapshot(); }
  catch (error) { console.error("Euro initial fetch failed", error); }
  return <CurrencyPageClient code="eur" initialData={initialData} />;
}
