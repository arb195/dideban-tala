import { AssetPageClient } from "@/components/markets/AssetPageClient";
import { assetMetadata } from "@/lib/market/asset-metadata";
import { loadInitialSnapshot } from "@/lib/market/initial-snapshot";

export const dynamic = "force-dynamic";
export const metadata = assetMetadata("OUNCE");

export default async function OuncePage() {
  return <AssetPageClient id="OUNCE" initialData={await loadInitialSnapshot()} />;
}
