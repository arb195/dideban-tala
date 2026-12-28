"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { AmountInput } from "@/components/converter/AmountInput";
import { TileArt } from "@/components/tiles/TileArt";
import { formatAmountInput, parsePersianAmount, quoteInToman } from "@/lib/conversion/catalog";
import { PURCHASE_DEFAULTS, quoteByBudget, quoteByWeight, type PurchaseQuote } from "@/lib/conversion/purchase";
import { formatNumber, tomanInWords } from "@/lib/formatters";
import { ASSET_VISUALS } from "@/lib/market/asset-visuals";
import type { MarketSnapshot } from "@/lib/market/types";
import { cn } from "@/lib/utils";

type Mode = "weight" | "budget";
const MAKING_CHOICES = [5, 10, 15, 20, 25];

function Field({ id, label, unit, value, onChange, invalid, big = false }: {
  id: string;
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  big?: boolean;
}) {
  return (
    <div className={cn("bill-field", big && "bill-field-big")}>
      <label htmlFor={id}>{label}</label>
      <span className="bill-input">
        <AmountInput id={id} value={value} onValueChange={onChange} placeholder="0" aria-invalid={invalid} />
        <span aria-hidden="true">{unit}</span>
      </span>
    </div>
  );
}

const PARTS: { key: "gold" | "making" | "profit" | "tax"; label: string }[] = [
  { key: "gold", label: "ارزش طلا" },
  { key: "making", label: "اجرت ساخت" },
  { key: "profit", label: "سود فروشنده" },
  { key: "tax", label: "مالیات" }
];

function Bill({ quote, mode }: { quote: PurchaseQuote | null; mode: Mode }) {
  const visual = ASSET_VISUALS.GOLD18;
  const weight = quote ? quote.weight.toLocaleString("en-US", { maximumFractionDigits: 3 }) : "—";
  return (
    <section className="bill glaze-zar" aria-label="فاکتور" aria-live="polite">
      <TileArt visual={visual} />
      <div className="bill-total">
        <p>{mode === "weight" ? "مبلغی که می‌پردازید" : "طلایی که می‌گیرید"}</p>
        <p className="bill-figure">
          <b className="numeric">{mode === "weight" ? formatNumber(quote?.total) : weight}</b>{" "}
          {mode === "weight" ? "تومان" : "گرم"}
        </p>
        <p className="bill-words">
          {mode === "weight" ? tomanInWords(quote?.total) : quote ? "طلای ۱۸ عیار، پس از کم‌شدن اجرت، سود و مالیات" : null}
        </p>
      </div>
      <div className="bill-bar" aria-hidden="true">
        {quote ? PARTS.map(({ key }) => <span key={key} data-part={key} style={{ flexGrow: quote[key] / quote.total }} />) : null}
      </div>
      <dl>
        {PARTS.map(({ key, label }) => (
          <div key={key}>
            <dt><i data-part={key} aria-hidden="true" />{label}</dt>
            <dd><b className="numeric">{formatNumber(quote?.[key])}</b> تومان</dd>
          </div>
        ))}
        <div className="bill-sum">
          <dt>جمع</dt>
          <dd><b className="numeric">{formatNumber(quote?.total)}</b> تومان</dd>
        </div>
      </dl>
      {quote ? (
        <p className="bill-share">
          از هر ۱۰۰ تومان، <b>{Math.round(quote.goldShare).toLocaleString("fa-IR")}</b> تومان ارزش خود طلاست.
        </p>
      ) : (
        <p className="bill-share">برای دیدن فاکتور، {mode === "weight" ? "وزن" : "بودجه"} و قیمت طلا را وارد کنید.</p>
      )}
    </section>
  );
}

export function PurchaseCalculator({ snapshot }: { snapshot: MarketSnapshot }) {
  const market = quoteInToman(snapshot, "GOLD18").priceInToman;
  const marketText = market === null ? "" : formatAmountInput(String(Math.round(market)));

  const [mode, setMode] = useState<Mode>("weight");
  const [weight, setWeight] = useState("5");
  const [budget, setBudget] = useState("100,000,000");
  // null follows the live market price until the person types the shop's own price.
  const [ownPrice, setOwnPrice] = useState<string | null>(null);
  const [making, setMaking] = useState(String(PURCHASE_DEFAULTS.makingPercent));
  const [profit, setProfit] = useState(String(PURCHASE_DEFAULTS.profitPercent));
  const [tax, setTax] = useState(String(PURCHASE_DEFAULTS.taxPercent));

  const priceText = ownPrice ?? marketText;
  const percent = (text: string) => (text.trim() === "" ? 0 : (parsePersianAmount(text) ?? NaN));
  const amount = parsePersianAmount(mode === "weight" ? weight : budget) ?? NaN;
  const rates = {
    pricePerGram: parsePersianAmount(priceText) ?? NaN,
    makingPercent: percent(making),
    profitPercent: percent(profit),
    taxPercent: percent(tax)
  };
  const quote = mode === "weight" ? quoteByWeight(amount, rates) : quoteByBudget(amount, rates);

  return (
    <div className="purchase">
      <form className="purchase-form" onSubmit={(event) => event.preventDefault()}>
        <fieldset className="segment">
          <legend className="sr-only">محاسبه بر اساس</legend>
          {([["weight", "وزن را می‌دانم"], ["budget", "بودجه را می‌دانم"]] as const).map(([value, label]) => (
            <label key={value}>
              <input type="radio" name="purchase-mode" value={value} checked={mode === value} onChange={() => setMode(value)} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>

        {mode === "weight" ? (
          <Field big id="bill-weight" label="وزن طلا" unit="گرم" value={weight} onChange={setWeight} />
        ) : (
          <Field big id="bill-budget" label="بودجه" unit="تومان" value={budget} onChange={setBudget} />
        )}

        <div>
          <Field id="bill-price" label="قیمت هر گرم طلای ۱۸ عیار" unit="تومان" value={priceText} onChange={setOwnPrice} />
          {ownPrice !== null && marketText ? (
            <button type="button" className="text-button" onClick={() => setOwnPrice(null)}>
              <RotateCcw size={15} aria-hidden="true" /> برگشت به قیمت بازار
            </button>
          ) : (
            <p className="bill-hint">{marketText ? "قیمت الان بازار است؛ اگر فروشنده قیمت دیگری می‌گوید، عوضش کنید." : "قیمت معتبر بازار در دسترس نیست؛ قیمت فروشنده را وارد کنید."}</p>
          )}
        </div>

        <div>
          <Field id="bill-making" label="اجرت ساخت" unit="٪" value={making} onChange={setMaking} />
          <div className="quick" role="group" aria-label="اجرت‌های رایج">
            {MAKING_CHOICES.map((choice) => (
              <button key={choice} type="button" aria-pressed={parsePersianAmount(making) === choice} onClick={() => setMaking(String(choice))}>
                {choice.toLocaleString("fa-IR")}٪
              </button>
            ))}
          </div>
        </div>

        <div className="bill-pair">
          <Field id="bill-profit" label="سود فروشنده" unit="٪" value={profit} onChange={setProfit} />
          <Field id="bill-tax" label="مالیات اجرت و سود" unit="٪" value={tax} onChange={setTax} />
        </div>
        <p className="bill-hint">سود ۷٪ و مالیات ۱۰٪ رقم‌های رایج‌اند. مالیات فقط روی اجرت و سود حساب می‌شود، نه خود طلا. اگر فاکتور شما فرق دارد، همین‌جا عوضشان کنید.</p>
      </form>
      <Bill quote={quote} mode={mode} />
    </div>
  );
}
