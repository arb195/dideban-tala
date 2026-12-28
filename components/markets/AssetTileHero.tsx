import { PriceMovement } from "@/components/dashboard/PriceMovement";
import { TileArt } from "@/components/tiles/TileArt";
import { Amount } from "@/components/ui/Amount";
import { formatMarketTime, tomanInWords } from "@/lib/formatters";
import type { TileVisual } from "@/lib/market/asset-visuals";
import { priceFormat } from "@/lib/market/price-format";
import type { MarketAsset } from "@/lib/market/types";

/** The tile from the home page, opened up: same glaze and engraving, more detail. */
export function AssetTileHero({
  asset,
  visual,
  title,
  per
}: {
  asset: MarketAsset | null;
  visual: TileVisual;
  title: string;
  per: string;
}) {
  const { unit, decimals } = priceFormat(asset);
  const words = unit === "تومان" ? tomanInWords(asset?.price) : null;

  return (
    <section className={`tile tile-hero asset-hero glaze-${visual.glaze}`} aria-labelledby="asset-title">
      <TileArt visual={visual} />
      <div className="tile-head">
        <h1 id="asset-title" className="tile-name">{title}</h1>
        <span className="tile-per">{per}</span>
      </div>
      <div className="tile-body">
        <Amount value={asset?.price} unit={unit} decimals={decimals} countUp className="tile-price" />
        {words ? <p className="asset-hero-words">{words}</p> : null}
        <PriceMovement
          change={asset?.change ?? null}
          percent={asset?.changePercent ?? null}
          unit={unit}
          decimals={decimals}
        />
        <p className="asset-hero-time">
          زمان نرخ: <span className="numeric">{formatMarketTime(asset?.timestampJalali, asset?.timestamp)}</span>
          {asset?.stale || asset?.quality.length ? (
            <span className="tile-flag">{asset.stale ? "قیمت قدیمی" : "نیازمند بررسی"}</span>
          ) : null}
        </p>
      </div>
    </section>
  );
}
