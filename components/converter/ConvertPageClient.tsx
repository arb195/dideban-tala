"use client";

import { useState, type KeyboardEvent } from "react";
import { ArrowLeftRight, ReceiptText } from "lucide-react";
import { MarketConverter } from "@/components/converter/MarketConverter";
import { PurchaseCalculator } from "@/components/converter/PurchaseCalculator";
import { MarketLayout } from "@/components/layout/MarketLayout";
import type { ConversionId } from "@/lib/conversion/catalog";
import type { MarketSnapshot } from "@/lib/market/types";

export type CalculatorTab = "convert" | "buy";

const TABS = [
  { id: "convert", label: "تبدیل", Icon: ArrowLeftRight },
  { id: "buy", label: "فاکتور خرید طلا", Icon: ReceiptText }
] as const;

export function ConvertPageClient({
  initialData,
  initialTab = "convert",
  initialFrom
}: {
  initialData?: MarketSnapshot;
  initialTab?: CalculatorTab;
  initialFrom?: ConversionId;
}) {
  const [tab, setTab] = useState<CalculatorTab>(initialTab);

  const open = (next: CalculatorTab) => {
    setTab(next);
    // Keeps the open tab on refresh and when the link is shared.
    window.history.replaceState(null, "", next === "buy" ? "/convert?tab=buy" : "/convert");
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = tab === "convert" ? "buy" : "convert";
    open(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <MarketLayout initialData={initialData} tape={false}>
      {(data) => (
        <>
          <div className="home-head">
            <h1>ماشین‌حساب</h1>
            <div className="tabs" role="tablist" aria-label="نوع محاسبه" onKeyDown={onKeyDown}>
              {TABS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  id={`tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  aria-controls={`panel-${id}`}
                  tabIndex={tab === id ? 0 : -1}
                  onClick={() => open(id)}
                >
                  <Icon size={17} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </div>
          {/* Both stay mounted, so switching tabs never loses what was typed. */}
          <div role="tabpanel" id="panel-convert" aria-labelledby="tab-convert" hidden={tab !== "convert"}>
            <MarketConverter
              snapshot={data}
              initialFrom={initialFrom ?? "IRT"}
              initialTo={!initialFrom || initialFrom === "IRT" ? "USD" : "IRT"}
              initialAmount={!initialFrom || initialFrom === "IRT" ? "10000000" : "1"}
            />
          </div>
          <div role="tabpanel" id="panel-buy" aria-labelledby="tab-buy" hidden={tab !== "buy"}>
            <PurchaseCalculator snapshot={data} />
          </div>
        </>
      )}
    </MarketLayout>
  );
}
