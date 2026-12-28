"use client";

import { useState } from "react";
import { AlertTriangle, ArrowUpDown, Check, ChevronDown, Copy } from "lucide-react";
import { AmountInput } from "@/components/converter/AmountInput";
import { ASSET_GROUPS, AssetPicker } from "@/components/converter/AssetPicker";
import { Medallion, TileArt } from "@/components/tiles/TileArt";
import {
  CONVERSION_CATALOG,
  CONVERSION_GROUP_NAMES,
  convertMarketAmount,
  displayConversionNumber,
  formatAmountInput,
  getConversionOption,
  parsePersianAmount,
  quoteInToman,
  type ConversionGroup,
  type ConversionId
} from "@/lib/conversion/catalog";
import { formatMarketTime, tomanInWords } from "@/lib/formatters";
import { ASSET_VISUALS } from "@/lib/market/asset-visuals";
import type { MarketSnapshot } from "@/lib/market/types";

type Side = "from" | "to";

const QUICK_TOMAN = [
  { amount: 1_000_000, label: "۱ میلیون" },
  { amount: 10_000_000, label: "۱۰ میلیون" },
  { amount: 50_000_000, label: "۵۰ میلیون" },
  { amount: 100_000_000, label: "۱۰۰ میلیون" },
  { amount: 1_000_000_000, label: "۱ میلیارد" }
];
const QUICK_UNITS: Record<ConversionGroup, number[]> = {
  money: [1, 100, 500, 1_000, 5_000],
  gold: [1, 2, 5, 10, 50],
  coin: [1, 2, 3, 5, 10],
  crypto: [0.01, 0.1, 1, 10, 100]
};

function quickAmounts(id: ConversionId) {
  if (id === "IRT") return QUICK_TOMAN;
  return QUICK_UNITS[getConversionOption(id).group].map((amount) => ({
    amount,
    label: amount.toLocaleString("fa-IR")
  }));
}

const toInput = (amount: number) =>
  formatAmountInput(amount.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 8 }));

/** The amount with its unit, e.g. "۱ گرم طلای ۱۸ عیار" but just "۱۰۰ دلار" for money. */
function unitName(id: ConversionId) {
  const { group, short, unit } = getConversionOption(id);
  return group === "gold" || group === "coin" ? `${unit} ${short}` : unit;
}

export function MarketConverter({
  snapshot,
  initialFrom = "GOLD18",
  initialTo = "IRT",
  initialAmount = "1",
  compact = false
}: {
  snapshot: MarketSnapshot;
  initialFrom?: ConversionId;
  initialTo?: ConversionId;
  initialAmount?: string;
  /** Without the list that shows the amount in every other unit. */
  compact?: boolean;
}) {
  const [pair, setPair] = useState<Record<Side, ConversionId>>({ from: initialFrom, to: initialTo });
  // Only the side the person typed in is stored; the other one always follows from it.
  const [typed, setTyped] = useState<{ side: Side; text: string }>({
    side: "from",
    text: formatAmountInput(initialAmount)
  });
  const [picking, setPicking] = useState<Side | null>(null);
  const [copied, setCopied] = useState(false);

  const other: Side = typed.side === "from" ? "to" : "from";
  const empty = typed.text.trim() === "";
  const parsed = empty ? null : parsePersianAmount(typed.text);
  const result = parsed === null ? null : convertMarketAmount(snapshot, parsed, pair[typed.side], pair[other]);
  const amounts = { [typed.side]: parsed, [other]: result?.value ?? null } as Record<Side, number | null>;
  const rate = convertMarketAmount(snapshot, 1, pair.from, pair.to);
  // "هر دلار ۲۸۹٬۵۰۰ تومان" reads better than "هر تومان ۰٫۰۰۰۰۰۳ دلار".
  const [rateBase, rateQuote] =
    rate.value !== null && rate.value < 0.1 ? [pair.to, pair.from] : [pair.from, pair.to];
  const error = !empty && parsed === null ? "یک عدد معتبر وارد کنید." : rate.reason;

  const type = (side: Side, text: string) => {
    setTyped({ side, text });
    setCopied(false);
  };
  const swap = () => {
    setPair({ from: pair.to, to: pair.from });
    setTyped({ side: other, text: typed.text });
    setCopied(false);
  };
  const select = (side: Side, id: ConversionId) => {
    const opposite: Side = side === "from" ? "to" : "from";
    if (id === pair[opposite]) return swap();
    setPair({ ...pair, [side]: id });
    setCopied(false);
  };
  const copy = async () => {
    if (amounts.to === null) return;
    try {
      await navigator.clipboard.writeText(displayConversionNumber(amounts.to, pair.to).replace(/,/g, ""));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const panel = (side: Side) => {
    const id = pair[side];
    const visual = ASSET_VISUALS[id];
    const value = amounts[side];
    const text = typed.side === side ? typed.text : value === null ? "" : displayConversionNumber(value, id);
    const words = (id === "IRT" ? tomanInWords(value) : null) ?? getConversionOption(id).unit;
    const label = side === "from" ? "مقدار" : "معادل";
    return (
      <div className={`swap-panel glaze-${visual.glaze}`}>
        <TileArt visual={visual} />
        <div className="swap-panel-head">
          <button
            type="button"
            className="asset-button"
            aria-haspopup="dialog"
            aria-label={`${getConversionOption(id).label}، تغییر دارایی ${side === "from" ? "مبدأ" : "مقصد"}`}
            onClick={() => setPicking(side)}
          >
            {getConversionOption(id).short}
            <ChevronDown size={18} aria-hidden="true" />
          </button>
        </div>
        <label className="swap-amount">
          <span className="sr-only">{`${label} به ${unitName(id)}`}</span>
          <AmountInput
            value={text}
            onValueChange={(next) => type(side, next)}
            placeholder="0"
            data-size={text.length > 15 ? "s" : text.length > 11 ? "m" : "l"}
            aria-invalid={side === typed.side && !empty && parsed === null}
          />
        </label>
        <p className="swap-words" aria-hidden="true">{words}</p>
      </div>
    );
  };

  const quoteTime = quoteInToman(snapshot, pair.from).timestamp ?? quoteInToman(snapshot, pair.to).timestamp;

  return (
    <div className={compact ? "converter converter-compact" : "converter"}>
      <section className="swap" aria-label="تبدیل با نرخ بازار">
        <div className="swap-panels">
          {panel("from")}
          <button type="button" className="swap-button" onClick={swap} aria-label="جابه‌جایی مبدأ و مقصد">
            <ArrowUpDown size={20} aria-hidden="true" />
          </button>
          {panel("to")}
        </div>

        <div className="quick" role="group" aria-label={`مقدارهای آماده به ${unitName(pair.from)}`}>
          {quickAmounts(pair.from).map(({ amount, label }) => (
            <button
              key={amount}
              type="button"
              aria-pressed={typed.side === "from" && parsed === amount}
              onClick={() => type("from", toInput(amount))}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="swap-foot">
          <div aria-live="polite">
            {error ? (
              <p className="swap-error"><AlertTriangle size={16} aria-hidden="true" />{error}</p>
            ) : (
              <p>
                هر {unitName(rateBase)} برابر <b className="numeric">{displayConversionNumber(convertMarketAmount(snapshot, 1, rateBase, rateQuote).value, rateQuote)}</b> {unitName(rateQuote)}
              </p>
            )}
          </div>
          <button type="button" className="copy-button" onClick={() => void copy()} disabled={amounts.to === null}>
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copied ? "کپی شد" : "کپی نتیجه"}
          </button>
        </div>
        <p className="swap-note">
          نرخ {formatMarketTime(null, quoteTime)}. کارمزد، اجرت و اختلاف خرید و فروش حساب نشده است.
        </p>
      </section>

      {compact ? null : (
        <section className="everywhere" aria-labelledby="everywhere-title">
          <h2 id="everywhere-title">
            {amounts.from === null ? "همین مقدار در بقیه بازار" : (
              <><span className="numeric">{displayConversionNumber(amounts.from, pair.from)}</span> {unitName(pair.from)} برابر است با</>
            )}
          </h2>
          <div className="everywhere-groups">
            {ASSET_GROUPS.map((group) => (
              <div key={group}>
                <h3>{CONVERSION_GROUP_NAMES[group]}</h3>
                {CONVERSION_CATALOG.filter((item) => item.group === group && item.id !== pair.from).map(({ id, short, unit }) => {
                  const value = amounts.from === null ? null : convertMarketAmount(snapshot, amounts.from, pair.from, id).value;
                  const available = quoteInToman(snapshot, id).priceInToman !== null;
                  return (
                    <button
                      key={id}
                      type="button"
                      className="everywhere-row"
                      aria-pressed={id === pair.to}
                      disabled={!available}
                      onClick={() => select("to", id)}
                    >
                      <Medallion visual={ASSET_VISUALS[id]} />
                      <span className="picker-name">{short}</span>
                      <span className="everywhere-value">
                        {available ? <><b className="numeric">{displayConversionNumber(value, id)}</b> {unit}</> : "نرخ معتبر ندارد"}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </section>
      )}

      {picking ? (
        <AssetPicker
          title={picking === "from" ? "چه چیزی را تبدیل می‌کنید؟" : "به چه چیزی تبدیل شود؟"}
          snapshot={snapshot}
          value={pair[picking]}
          onSelect={(id) => select(picking, id)}
          onClose={() => setPicking(null)}
        />
      ) : null}
    </div>
  );
}
