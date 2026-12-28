"use client";

import { Info } from "lucide-react";
import { DailyRange } from "@/components/dashboard/DailyRange";
import { BackLink } from "@/components/layout/BackLink";
import { MarketLayout } from "@/components/layout/MarketLayout";
import { AssetTileHero } from "@/components/markets/AssetTileHero";
import { CalculatorSection } from "@/components/markets/CalculatorSection";
import { DailyReading } from "@/components/markets/DailyReading";
import { PriceTile } from "@/components/tiles/PriceTile";
import { Amount } from "@/components/ui/Amount";
import { calculateCoinPremium, indicativeEurUsdRate } from "@/lib/analysis/market-insights";
import {
  CONVERSION_CATALOG,
  convertMarketAmount,
  displayConversionNumber,
  getConversionAsset,
  getConversionOption,
  quoteInToman,
  type ConversionGroup,
  type ConversionId
} from "@/lib/conversion/catalog";
import { formatPercent, formatSignedPercent } from "@/lib/formatters";
import { ASSET_VISUALS } from "@/lib/market/asset-visuals";
import { priceFormat } from "@/lib/market/price-format";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

const SIBLINGS_TITLE: Record<ConversionGroup, string> = {
  money: "ارزهای دیگر",
  gold: "نرخ‌های دیگر طلا",
  coin: "سکه‌های دیگر",
  crypto: "رمزارزهای دیگر"
};

function TradingFacts({ id, asset, snapshot }: { id: ConversionId; asset: MarketAsset | null; snapshot: MarketSnapshot }) {
  const { unit, decimals } = priceFormat(asset);
  const inToman = unit === "دلار" ? quoteInToman(snapshot, id).priceInToman : null;
  const spread =
    asset && !asset.stale && !asset.quality.length && asset.low && asset.high && asset.high >= asset.low
      ? ((asset.high - asset.low) / asset.low) * 100
      : null;

  return (
    <section className="surface p-5 sm:p-6">
      <div className="section-head"><h2>جزئیات معاملات روز</h2></div>
      <dl className="mt-3 divide-y divide-[var(--border-soft)] text-xs">
        {inToman === null ? null : (
          <div className="fact-row"><dt>معادل تومانی با دلار آزاد</dt><dd><Amount value={inToman} /></dd></div>
        )}
        <div className="fact-row"><dt>قیمت آغازین</dt><dd><Amount value={asset?.open} unit={unit} decimals={decimals} /></dd></div>
        <div className="fact-row"><dt>بسته‌شدن قبلی</dt><dd><Amount value={asset?.previousClose} unit={unit} decimals={decimals} /></dd></div>
        <div className="fact-row"><dt>دامنه نوسان روز</dt><dd className="numeric">{formatPercent(spread)}</dd></div>
      </dl>
    </section>
  );
}

/** Dollar against euro uses the stricter same-hour check; the rest go through the converter. */
function CrossRate({ id, snapshot }: { id: ConversionId; snapshot: MarketSnapshot }) {
  const other: ConversionId = id === "USD" ? "EUR" : "USD";
  const eurUsd = indicativeEurUsdRate(snapshot.usd, snapshot.eur);
  const rate =
    id === "EUR" ? eurUsd
    : id === "USD" ? (eurUsd === null ? null : 1 / eurUsd)
    : convertMarketAmount(snapshot, 1, id, other).value;
  // A lira is a fraction of a cent, so state the larger currency as the unit.
  const flip = rate !== null && rate < 0.1;
  const [base, quote] = flip ? [other, id] : [id, other];

  return (
    <section className="surface p-5 sm:p-6">
      <div className="section-head"><h2>برابری با {getConversionOption(other).short}</h2></div>
      <p className="numeric mt-4 text-3xl font-black text-[var(--gold-soft)]">
        {rate === null ? "—" : (flip ? 1 / rate : rate).toFixed(4)}
      </p>
      <p className="mt-1 text-xs text-[var(--muted)]">
        {getConversionOption(quote).unit} به‌ازای یک {getConversionOption(base).unit}
      </p>
      <p className="mt-4 text-[12.5px] leading-7 text-[var(--muted)]">
        {rate === null
          ? "زمان ثبت قیمت دو ارز از هم دور است یا یکی از نرخ‌ها معتبر نیست؛ برای همین برابری حساب نشد."
          : "از تقسیم قیمت دو ارز در بازار ایران به دست می‌آید و نرخ جهانی فارکس نیست."}
      </p>
    </section>
  );
}

function coinBubble(snapshot: MarketSnapshot, id: ConversionId) {
  const { coins } = snapshot;
  switch (id) {
    case "BAHAR": return coins.baharBubble;
    case "HALF": return coins.halfBubble;
    case "QUARTER": return coins.quarterBubble;
    case "GERAMI": return coins.geramiBubble;
    default: return coins.emamiBubble;
  }
}

export function CoinBubble({ id, snapshot }: { id: ConversionId; snapshot: MarketSnapshot }) {
  const bubble = coinBubble(snapshot, id);
  const premium = calculateCoinPremium(getConversionAsset(snapshot, id), bubble);
  return (
    <section className="surface h-full p-5 sm:p-6">
      <div className="section-head"><h2>حباب {ASSET_VISUALS[id].name}</h2></div>
      <Amount value={bubble?.price} signed className="mt-5 text-2xl font-black" />
      <p className="numeric mt-2 text-lg font-bold text-[var(--gold-soft)]">{formatSignedPercent(premium?.percent)}</p>
      <div className="mt-6 border-t border-[var(--border-soft)] pt-4">
        <p className="text-xs text-[var(--muted)]">ارزش بدون حباب (تقریبی)</p>
        <Amount value={premium?.theoreticalPrice} className="mt-1 text-lg font-bold" />
        {premium ? null : <p className="mt-3 text-[12.5px] text-[var(--warning)]">داده کافی و معتبر برای محاسبه درصد وجود ندارد.</p>}
      </div>
    </section>
  );
}

/** What the ounce and the dollar say a gram of 18-karat gold should cost. */
function OunceToGram({ snapshot }: { snapshot: MarketSnapshot }) {
  const ounce = quoteInToman(snapshot, "OUNCE").priceInToman;
  const pure = ounce === null ? null : ounce / 31.1034768;
  return (
    <section className="surface p-5 sm:p-6">
      <div className="section-head"><h2>ارزش جهانی هر گرم طلا</h2></div>
      <dl className="mt-3 divide-y divide-[var(--border-soft)] text-xs">
        <div className="fact-row"><dt>طلای ۱۸ عیار از روی اونس و دلار</dt><dd><Amount value={pure === null ? null : pure * 0.75} /></dd></div>
        <div className="fact-row"><dt>طلای ۱۸ عیار در بازار ایران</dt><dd><Amount value={snapshot.gold18?.price} /></dd></div>
      </dl>
      <p className="mt-3 text-[12.5px] leading-7 text-[var(--muted)]">اختلاف این دو عدد نشان می‌دهد بازار داخلی گران‌تر یا ارزان‌تر از قیمت جهانی است.</p>
    </section>
  );
}

export function AssetPageClient({ id, initialData }: { id: ConversionId; initialData?: MarketSnapshot }) {
  const visual = ASSET_VISUALS[id];
  const { group } = getConversionOption(id);
  const siblings = CONVERSION_CATALOG.filter(
    (item) => item.group === group && item.id !== id && item.id !== "IRT" && ASSET_VISUALS[item.id].href !== visual.href
  );

  return (
    <MarketLayout initialData={initialData}>
      {(data) => {
        const asset = getConversionAsset(data, id);
        const { unit, decimals } = priceFormat(asset);
        const daily = <DailyRange price={asset?.price ?? null} low={asset?.low ?? null} high={asset?.high ?? null} unit={unit} decimals={decimals} />;
        return (
          <>
            <BackLink />
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <AssetTileHero asset={asset} visual={visual} title={visual.name} per={visual.per} />
              </div>
              <div className="grid content-start gap-4 lg:col-span-5">
                <DailyReading asset={asset} />
                <TradingFacts id={id} asset={asset} snapshot={data} />
              </div>
              <div className="lg:col-span-7">{daily}</div>
              <div className="lg:col-span-5">
                {group === "coin" ? <CoinBubble id={id} snapshot={data} /> : null}
                {group === "money" ? <CrossRate id={id} snapshot={data} /> : null}
                {id === "OUNCE" ? <OunceToGram snapshot={data} /> : null}
                {group === "crypto" ? (
                  <section className="surface h-full p-5 sm:p-6">
                    <div className="section-head"><h2>یک {visual.name} برابر است با</h2></div>
                    <dl className="mt-3 divide-y divide-[var(--border-soft)] text-xs">
                      {(["USD", "GOLD18", "EMAMI"] as const).map((target) => (
                        <div className="fact-row" key={target}>
                          <dt>{getConversionOption(target).label}</dt>
                          <dd><span className="numeric">{displayConversionNumber(convertMarketAmount(data, 1, id, target).value, target)}</span> {getConversionOption(target).unit}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ) : null}
              </div>
            </div>
            <CalculatorSection snapshot={data} from={id} title={`محاسبه ارزش ${visual.name}`} />
            <h2 className="siblings-title">{SIBLINGS_TITLE[group]}</h2>
            <div className="wall-strip">
              {siblings.map((item) => <PriceTile key={item.id} id={item.id} snapshot={data} size="strip" />)}
            </div>
            <p className="market-note"><Info size={16} className="mt-1 shrink-0 text-[var(--gold)]" />نوسان و بازه قیمت مربوط به آخرین روز گزارش‌شده است. از این داده روند تاریخی یا سیگنال قطعی ساخته نمی‌شود.</p>
          </>
        );
      }}
    </MarketLayout>
  );
}
