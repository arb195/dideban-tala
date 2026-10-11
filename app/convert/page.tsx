import type { Metadata } from "next";
import { ConvertPageClient } from "@/components/converter/ConvertPageClient";
import { getMarketSnapshot } from "@/lib/market/provider";
import type { MarketSnapshot } from "@/lib/market/types";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مبدل طلا، ارز و سکه | دیدبان طلا", description: "تبدیل تومان، دلار، یورو، طلا، انواع سکه و رمزارزها به یکدیگر بر پایه نرخ روز با کنترل کیفیت داده" };
export default async function ConvertPage() {
  let initialData: MarketSnapshot | undefined;
  try { initialData = await getMarketSnapshot(); } catch(error) {console.error("Converter initial fetch failed",error);}
  return <ConvertPageClient initialData={initialData} />;
}
