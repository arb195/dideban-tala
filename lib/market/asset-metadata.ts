import type { Metadata } from "next";
import type { ConversionId } from "@/lib/conversion/catalog";
import { ASSET_VISUALS } from "@/lib/market/asset-visuals";

export function assetMetadata(id: ConversionId | null): Metadata {
  if (!id) return {};
  const { name } = ASSET_VISUALS[id];
  return {
    title: `قیمت ${name} | دیدبان طلا`,
    description: `قیمت امروز ${name}، تغییر روزانه، کف و سقف روز و تبدیل آن به تومان، طلا و ارزهای دیگر`
  };
}
