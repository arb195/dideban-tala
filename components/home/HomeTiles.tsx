import type { CSSProperties } from "react";
import Link from "next/link";
import { Calculator, CirclePause, TrendingDown, TrendingUp } from "lucide-react";
import { PriceTile } from "@/components/tiles/PriceTile";
import { TileArt } from "@/components/tiles/TileArt";
import { Amount } from "@/components/ui/Amount";
import { getActionCopy, ACTION_ZONES, type MarketAction } from "@/lib/analysis/action";
import {
  convertMarketAmount,
  displayConversionNumber,
  type ConversionId
} from "@/lib/conversion/catalog";
import { formatSignedPercent } from "@/lib/formatters";
import { MELTED_VISUAL } from "@/lib/market/asset-visuals";
import type { MarketSnapshot } from "@/lib/market/types";
import { clamp } from "@/lib/utils";

const ACTION_STYLE: Record<MarketAction, { color: string; Icon: typeof TrendingUp }> = {
  BUY: { color: "var(--buy)", Icon: TrendingUp },
  SELL: { color: "var(--sell)", Icon: TrendingDown },
  HOLD: { color: "var(--hold)", Icon: CirclePause }
};

function VerdictTile({ snapshot }: { snapshot: MarketSnapshot }) {
  const { opportunity } = snapshot;
  const copy = getActionCopy(opportunity?.signal ?? "DATA_UNAVAILABLE");
  const { color, Icon } = ACTION_STYLE[copy.action];
  const score = opportunity?.score ?? null;

  return (
    <Link
      href="/gold#verdict"
      className="tile tile-wide glaze-plain tile-verdict"
      style={{ gridArea: "verdict", "--accent": color } as CSSProperties}
    >
      <span className="tile-head">
        <span className="tile-name">پیشنهاد دیدبان برای طلا</span>
        <Icon size={22} strokeWidth={2.2} className="tile-verdict-icon" aria-hidden="true" />
      </span>
      <span className="tile-body">
        <strong className="tile-verdict-title">{copy.title}</strong>
        <span className="tile-per">{copy.tag}</span>
        {score === null ? null : (
          <span className="tile-gauge">
            <span className="tile-gauge-track" aria-hidden="true">
              <span style={{ width: `${ACTION_ZONES.SELL_MAX}%`, background: "var(--sell)" }} />
              <span
                style={{
                  width: `${ACTION_ZONES.BUY_MIN - ACTION_ZONES.SELL_MAX}%`,
                  background: "var(--hold)"
                }}
              />
              <span style={{ flex: 1, background: "var(--buy)" }} />
              <i style={{ insetInlineStart: `${clamp(score, 2, 98)}%` }} />
            </span>
            <span className="tile-gauge-score">
              امتیاز <b className="numeric">{Math.round(score)}</b> از ۱۰۰
            </span>
          </span>
        )}
      </span>
    </Link>
  );
}

function MeltedTile({ snapshot }: { snapshot: MarketSnapshot }) {
  const { bubbleAnalysis, meltedGoldTransfer } = snapshot;
  const price = bubbleAnalysis?.marketPrice ?? meltedGoldTransfer?.price ?? null;
  return (
    <Link href="/melted" className="tile tile-wide glaze-umber" style={{ gridArea: "melted" }}>
      <TileArt visual={MELTED_VISUAL} />
      <span className="tile-head">
        <span className="tile-name">آبشده</span>
        <span className="tile-per">هر مثقال</span>
      </span>
      <span className="tile-body">
        {price === null ? (
          <span className="tile-missing">قیمت در دسترس نیست</span>
        ) : (
          <Amount value={price} className="tile-price" />
        )}
        {bubbleAnalysis ? (
          <span className="tile-meta tile-bubble">
            حباب <b className="numeric">{formatSignedPercent(bubbleAnalysis.percent)}</b>
            <span>
              {bubbleAnalysis.percent < 0
                ? "ارزان‌تر از ارزش جهانی"
                : bubbleAnalysis.percent > 0
                  ? "گران‌تر از ارزش جهانی"
                  : "برابر ارزش جهانی"}
            </span>
          </span>
        ) : null}
      </span>
    </Link>
  );
}

const SAMPLE_TOMAN = 10_000_000;
const SAMPLES: { id: ConversionId; unit: string }[] = [
  { id: "USD", unit: "دلار" },
  { id: "GOLD18", unit: "گرم طلا" }
];

function CalculatorTile({ snapshot }: { snapshot: MarketSnapshot }) {
  const samples = SAMPLES.map(({ id, unit }) => ({
    unit,
    value: convertMarketAmount(snapshot, SAMPLE_TOMAN, "IRT", id).value,
    id
  })).filter(({ value }) => value !== null);

  return (
    <Link href="/convert" className="tile tile-wide glaze-plain tile-calc" style={{ gridArea: "calc" }}>
      <span className="tile-head">
        <span className="tile-name">ماشین‌حساب</span>
        <Calculator size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="tile-body">
        {samples.length ? (
          <span className="tile-calc-sample">
            <span>با ۱۰ میلیون تومان</span>
            {samples.map(({ id, unit, value }) => (
              <span key={id}>
                <b className="numeric">{displayConversionNumber(value, id)}</b> {unit}
              </span>
            ))}
          </span>
        ) : null}
        <span className="tile-per">تبدیل طلا، ارز و سکه، و فاکتور خرید طلا</span>
      </span>
    </Link>
  );
}

const GROUPS: { title: string; name: string; ids: ConversionId[] }[] = [
  { title: "ارزهای دیگر", name: "money", ids: ["AED", "GBP", "TRY", "CAD", "CHF", "CNY"] },
  { title: "سکه‌های دیگر", name: "coins", ids: ["BAHAR", "HALF", "QUARTER", "GERAMI"] },
  { title: "رمزارزها", name: "crypto", ids: ["BTC", "ETH", "USDT"] }
];

/** The prices people check first form the wall; the rest follow by kind, under their own title. */
export function HomeTiles({ snapshot }: { snapshot: MarketSnapshot }) {
  return (
    <>
      <div className="wall">
        <PriceTile id="GOLD18" snapshot={snapshot} size="hero" area="gold" />
        <PriceTile id="USD" snapshot={snapshot} size="wide" area="usd" />
        <PriceTile id="EUR" snapshot={snapshot} area="eur" />
        <PriceTile id="EMAMI" snapshot={snapshot} size="wide" area="emami" />
        <PriceTile id="OUNCE" snapshot={snapshot} area="ounce" />
        <VerdictTile snapshot={snapshot} />
        <MeltedTile snapshot={snapshot} />
        <CalculatorTile snapshot={snapshot} />
      </div>
      {GROUPS.map(({ title, name, ids }) => (
        <section key={name} className="wall-group" aria-labelledby={`group-${name}`}>
          <h2 id={`group-${name}`}>{title}</h2>
          <div className={`wall-row wall-row-${name}`}>
            {ids.map((id) => <PriceTile key={id} id={id} snapshot={snapshot} />)}
          </div>
        </section>
      ))}
    </>
  );
}
