import { getMarketSnapshot } from "@/lib/market/provider";
import type { MarketSnapshot } from "@/lib/market/types";

/** Server-rendered first paint. On failure the page still loads and the browser retries. */
export async function loadInitialSnapshot(): Promise<MarketSnapshot | undefined> {
  try {
    return await getMarketSnapshot();
  } catch (error) {
    console.error("Initial market fetch failed", error);
    return undefined;
  }
}
