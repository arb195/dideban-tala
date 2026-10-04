import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { getMarketSnapshot } from "@/lib/market/provider";
import type { MarketSnapshot } from "@/lib/market/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialData: MarketSnapshot | undefined;
  try {
    initialData = await getMarketSnapshot();
  } catch (error) {
    console.error("Initial market fetch failed", error);
  }

  return <DashboardClient initialData={initialData} />;
}
