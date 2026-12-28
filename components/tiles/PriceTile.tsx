import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Medallion, TileArt } from "@/components/tiles/TileArt";
import { Amount } from "@/components/ui/Amount";
import { dailyPricePosition } from "@/lib/analysis/market-insights";
import { getConversionAsset, type ConversionId } from "@/lib/conversion/catalog";
import { formatNumber, formatSignedPercent, tomanInWords } from "@/lib/formatters";
import { ASSET_VISUALS } from "@/lib/market/asset-visuals";
import { priceFormat } from "@/lib/market/price-format";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";
import { cn } from "@/lib/utils";

export function TileChange({ percent }: { percent: number | null | undefined }) {
  if (typeof percent !== "number" || !Number.isFinite(percent)) return null;
  const Icon = percent > 0 ? ArrowUp : percent < 0 ? ArrowDown : null;
  return (
    <span className={cn("tile-change", percent > 0 && "is-up", percent < 0 && "is-down")}>
      {Icon ? <Icon size={14} strokeWidth={2.6} aria-hidden="true" /> : null}
      <span className="numeric">{formatSignedPercent(percent)}</span>
      <span className="sr-only">تغییر امروز</span>
    </span>
  );
}

/** Where the price sits between today's low and high. */
export function TileRange({ asset }: { asset: MarketAsset | null }) {
  const position = dailyPricePosition(asset);
  if (!asset || position === null || asset.high === asset.low) return null;
  const { decimals } = priceFormat(asset);
  return (
    <span className="tile-range">
      <span className="tile-range-track" aria-hidden="true">
        <span style={{ insetInlineStart: `${position}%` }} />
      </span>
      <span className="tile-range-ends">
        <span>
          کف امروز <b className="numeric">{formatNumber(asset.low, decimals)}</b>
        </span>
        <span>
          سقف <b className="numeric">{formatNumber(asset.high, decimals)}</b>
        </span>
      </span>
    </span>
  );
}

export type TileSize = "hero" | "wide" | "small" | "strip";

export function PriceTile({
  id,
  snapshot,
  size = "small",
  area
}: {
  id: ConversionId;
  snapshot: MarketSnapshot;
  size?: TileSize;
  area?: string;
}) {
  const visual = ASSET_VISUALS[id];
  const asset = getConversionAsset(snapshot, id);
  const { unit, decimals } = priceFormat(asset);
  const missing = typeof asset?.price !== "number";

  return (
    <Link
      href={visual.href}
      className={`tile tile-${size} glaze-${visual.glaze}`}
      style={area ? { gridArea: area } : undefined}
    >
      {size === "strip" ? <Medallion visual={visual} /> : <TileArt visual={visual} />}
      <span className="tile-head">
        <span className="tile-name">{visual.name}</span>
        {size === "strip" ? null : <span className="tile-per">{visual.per}</span>}
      </span>
      <span className="tile-body">
        {missing ? (
          <span className="tile-missing">قیمت در دسترس نیست</span>
        ) : (
          <Amount
            value={asset?.price}
            unit={unit}
            decimals={decimals}
            countUp={size === "hero"}
            className="tile-price"
          />
        )}
        {size === "hero" && unit === "تومان" ? (
          <span className="tile-per">{tomanInWords(asset?.price)}</span>
        ) : null}
        <span className="tile-meta">
          <TileChange percent={asset?.changePercent} />
          {asset?.stale ? (
            <span className="tile-flag">قیمت قدیمی</span>
          ) : asset?.quality.length ? (
            <span className="tile-flag">نیازمند بررسی</span>
          ) : null}
        </span>
        {size === "hero" || size === "wide" ? <TileRange asset={asset} /> : null}
      </span>
    </Link>
  );
}
