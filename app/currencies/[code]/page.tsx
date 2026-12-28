import { notFound } from "next/navigation";
import { AssetPageClient } from "@/components/markets/AssetPageClient";
import { assetMetadata } from "@/lib/market/asset-metadata";
import { assetIdFromPath } from "@/lib/market/asset-visuals";
import { loadInitialSnapshot } from "@/lib/market/initial-snapshot";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ code: string }> };

const resolve = async ({ params }: Props) => assetIdFromPath(`/currencies/${(await params).code}`);

export async function generateMetadata(props: Props) {
  return assetMetadata(await resolve(props));
}

export default async function CurrencyPage(props: Props) {
  const id = await resolve(props);
  if (!id) notFound();
  return <AssetPageClient id={id} initialData={await loadInitialSnapshot()} />;
}
